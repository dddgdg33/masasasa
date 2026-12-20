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

    const url = new URL(req.url);
    const rawTimeframe = url.searchParams.get("timeframe") || "30";
    const parsedTimeframe = Number.parseInt(rawTimeframe, 10);
    if (!Number.isInteger(parsedTimeframe) || parsedTimeframe < 1 || parsedTimeframe > 3650) {
      return jsonResponse({ error: "Parameter timeframe harus antara 1 hingga 3650 hari." }, 400, corsHeaders);
    }
    const projectType = url.searchParams.get("projectType")?.trim() || null;

    const { data: analytics, error } = await auth.callerClient.rpc("get_project_analytics", {
      days_back: parsedTimeframe,
      project_type_filter: projectType,
    });
    if (error) throw error;

    return jsonResponse(analytics, 200, corsHeaders);
  } catch (error) {
    console.error("[project-analytics] Request failed:", error);
    return jsonResponse({ error: "Gagal memuat analitik proyek." }, 500, corsHeaders);
  }
});