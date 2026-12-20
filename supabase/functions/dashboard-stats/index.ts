import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildCorsHeaders, handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAuthenticatedUser } from "../_shared/auth.ts";

serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req, { methods: "GET, POST, OPTIONS" });
  const preflight = handleCorsPreflight(req, corsHeaders);
  if (preflight) return preflight;

  if (req.method !== "GET" && req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, corsHeaders);
  }

  try {
    const auth = await requireAuthenticatedUser(req, corsHeaders);
    if (auth instanceof Response) return auth;

    const { data: stats, error } = await auth.callerClient.rpc("get_dashboard_stats");
    if (error) throw error;

    return jsonResponse(stats, 200, corsHeaders);
  } catch (error) {
    console.error("[dashboard-stats] Request failed:", error);
    return jsonResponse({ error: "Gagal memuat statistik dashboard." }, 500, corsHeaders);
  }
});