import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildCorsHeaders, handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAdminUser } from "../_shared/auth.ts";

const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req, { methods: "POST, OPTIONS" });
  const preflight = handleCorsPreflight(req, corsHeaders);
  if (preflight) return preflight;

  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, corsHeaders);

  try {
    const admin = await requireAdminUser(req, corsHeaders);
    if (admin instanceof Response) return admin;

    const body = await req.json().catch(() => null);
    const action = body?.action;
    if (action === "status") {
      const { count, error } = await admin.adminClient
        .from("google_calendar_feed_tokens")
        .select("token_hash", { count: "exact", head: true });
      if (error) throw error;
      return jsonResponse({ active: (count || 0) > 0 }, 200, corsHeaders);
    }

    if (action === "revoke") {
      const { error } = await admin.adminClient
        .from("google_calendar_feed_tokens")
        .delete()
        .not("token_hash", "is", null);
      if (error) throw error;
      return jsonResponse({ active: false }, 200, corsHeaders);
    }

    if (action === "create") {
      const randomToken = new Uint8Array(32);
      crypto.getRandomValues(randomToken);
      const token = Array.from(randomToken, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const tokenHash = await sha256(token);
      const { error: deleteError } = await admin.adminClient
        .from("google_calendar_feed_tokens")
        .delete()
        .not("token_hash", "is", null);
      if (deleteError) throw deleteError;
      const { error: insertError } = await admin.adminClient.from("google_calendar_feed_tokens").insert({
        token_hash: tokenHash,
        created_by: admin.user.id,
      });
      if (insertError) throw insertError;

      const baseUrl = admin.supabaseUrl.replace(/\/+$/, "");
      return jsonResponse(
        { active: true, url: `${baseUrl}/functions/v1/google-calendar-feed?token=${token}` },
        200,
        corsHeaders,
      );
    }

    return jsonResponse({ error: "Unsupported action." }, 400, corsHeaders);
  } catch (error) {
    console.error("[google-calendar-sync] Request failed:", error);
    return jsonResponse({ error: "Gagal memproses sinkronisasi kalender." }, 500, corsHeaders);
  }
});