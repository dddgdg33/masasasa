import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import webpush from "npm:web-push@3.6.7";
import { buildCorsHeaders, handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAdminUser } from "../_shared/auth.ts";

function sanitizePushUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== "string") return "/";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "/";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "/";
  }
  return "/";
}

const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY");
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY");

const VAPID_SUBJECT =
  Deno.env.get("VAPID_SUBJECT") || "mailto:atter@admin.com";

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req, { methods: "POST, OPTIONS" });
  const preflight = handleCorsPreflight(req, corsHeaders);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, corsHeaders);
  }

  try {
    const admin = await requireAdminUser(req, corsHeaders);
    if (admin instanceof Response) return admin;
    const { adminClient: supabase, user: authUser, authorization } = admin;
    const authData = { user: authUser };

    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      return jsonResponse({ error: "Web Push is not configured." }, 503, corsHeaders);
    }

    const body = await req.json().catch(() => ({}));
    const { vendor_id, user_id, event_type, title, message, url, icon, tag } = body;

    // Strict multi-tenant validation: vendor_id is required
    if (!vendor_id) {
      return new Response(
        JSON.stringify({ error: "vendor_id is required for multi-tenant isolation" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let loginTargetEndpoints: string[] | null = null;
    if (event_type === "login") {
      // A login alert can only be sent to other active sessions belonging to
      // the same authenticated account. Resolve endpoints server-side so a
      // caller cannot target another account's browser subscriptions.
      if (!user_id || user_id !== authData.user.id) {
        return new Response(JSON.stringify({ error: "Login alerts may only target the current account." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const token = authorization.replace(/^Bearer\s+/i, "").split(".")[1] || "";
      let currentSessionId: string | null = null;
      try {
        const normalizedToken = token.replace(/-/g, "+").replace(/_/g, "/");
        const paddedToken = normalizedToken.padEnd(Math.ceil(normalizedToken.length / 4) * 4, "=");
        const payload = token ? JSON.parse(atob(paddedToken)) : null;
        currentSessionId = typeof payload?.session_id === "string" ? payload.session_id : null;
      } catch {
        currentSessionId = null;
      }
      if (!currentSessionId) {
        return jsonResponse({ error: "Current login session could not be verified." }, 401, corsHeaders);
      }

      const { data: activeEndpoints, error: sessionsError } = await supabase.rpc(
        "get_active_other_login_push_endpoints",
        { p_user_id: user_id, p_excluded_session_id: currentSessionId },
      );
      if (sessionsError) throw sessionsError;
      loginTargetEndpoints = [...new Set((activeEndpoints || [])
        .map((target) => target.endpoint)
        .filter((endpoint): endpoint is string => Boolean(endpoint)))];
      if (loginTargetEndpoints.length === 0) {
        return new Response(JSON.stringify({
          success: true,
          message: "No other active sessions with Web Push enabled.",
          deliveredCount: 0,
          totalSubscriptions: 0,
        }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    // Query active push subscriptions only for this vendor. Login alerts are
    // further restricted to push endpoints stored on other live sessions.
    let query = supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth, user_id")
      .eq("vendor_id", vendor_id)
      .eq("is_active", true);

    if (user_id) {
      query = query.eq("user_id", user_id);
    }
    if (loginTargetEndpoints) {
      query = query.in("endpoint", loginTargetEndpoints);
    }

    const { data: subscriptions, error: dbError } = await query;
    if (dbError) throw dbError;

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No active push subscriptions found for this vendor.",
          deliveredCount: 0,
          totalSubscriptions: 0,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const pushPayload = JSON.stringify({
      title: title || "MASSA.PHOTO",
      body: message || "Ada pembaruan baru di aplikasi.",
      icon: icon || "/pwa-192x192.png",
      badge: "/pwa-192x192.png",
      url: sanitizePushUrl(url),
      tag: tag || `masa-poto-${Date.now()}`,
      timestamp: Date.now(),
    });

    let deliveredCount = 0;
    let failedCount = 0;
    const staleSubscriptionIds: string[] = [];

    await Promise.all(
      subscriptions.map(async (sub) => {
        try {
          const pushSubscription = {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          };

          await webpush.sendNotification(pushSubscription, pushPayload);
          deliveredCount++;
        } catch (pushErr: any) {
          failedCount++;
          console.warn("[send-web-push] Delivery failed for endpoint:", sub.endpoint, pushErr?.statusCode);
          // If 404 or 410 Gone, the subscription is expired or cancelled by browser
          if (pushErr?.statusCode === 404 || pushErr?.statusCode === 410) {
            staleSubscriptionIds.push(sub.id);
          }
        }
      })
    );

    // Deactivate stale subscriptions
    if (staleSubscriptionIds.length > 0) {
      const { error: cleanErr } = await supabase
        .from("push_subscriptions")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .in("id", staleSubscriptionIds);
      if (cleanErr) {
        console.warn("[send-web-push] Stale cleanup error:", cleanErr);
      }
    }

    return jsonResponse(
      {
        success: true,
        deliveredCount,
        failedCount,
        totalSubscriptions: subscriptions.length,
        cleanedStaleCount: staleSubscriptionIds.length,
      },
      200,
      corsHeaders,
    );
  } catch (error: unknown) {
    console.error("[send-web-push] Unhandled error:", error);
    return jsonResponse({ error: "Push dispatch failed." }, 500, corsHeaders);
  }
});
