import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildCorsHeaders, handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAdminUser } from "../_shared/auth.ts";

/**
 * admin-update-user-password
 * Updates a target user's password via the Supabase Admin API.
 * Requires the caller to be authenticated as an Admin.
 *
 * Body: { targetUserId: string, newPassword: string }
 */
serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req, { methods: "POST, OPTIONS" });
  const preflight = handleCorsPreflight(req, corsHeaders);
  if (preflight) return preflight;

  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, corsHeaders);

  try {
    const admin = await requireAdminUser(req, corsHeaders);
    if (admin instanceof Response) return admin;

    const body = await req.json().catch(() => null);
    const targetUserId = typeof body?.targetUserId === "string" ? body.targetUserId.trim() : "";
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword.trim() : "";

    if (!targetUserId) return jsonResponse({ error: "targetUserId wajib diisi." }, 400, corsHeaders);
    if (!newPassword || newPassword.length < 6) {
      return jsonResponse({ error: "Kata sandi baru minimal 6 karakter." }, 400, corsHeaders);
    }

    const { error: updateError } = await admin.adminClient.auth.admin.updateUserById(targetUserId, {
      password: newPassword,
    });
    if (updateError) return jsonResponse({ error: updateError.message }, 400, corsHeaders);

    return jsonResponse({ success: true }, 200, corsHeaders);
  } catch (error) {
    console.error("[admin-update-user-password] Request failed:", error);
    return jsonResponse({ error: "Gagal memperbarui kata sandi." }, 500, corsHeaders);
  }
});
