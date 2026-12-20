import { createClient, type SupabaseClient, type User } from "https://esm.sh/@supabase/supabase-js@2";
import { jsonResponse } from "./cors.ts";

export interface AuthenticatedContext {
  callerClient: SupabaseClient;
  user: User;
  authorization: string;
  supabaseUrl: string;
  anonKey: string;
}

export interface AdminContext extends AuthenticatedContext {
  adminClient: SupabaseClient;
  appUser: { id: string; email: string; role: string };
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function requireAuthenticatedUser(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<AuthenticatedContext | Response> {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const authorization = req.headers.get("Authorization")?.trim() ?? "";

  if (!supabaseUrl || !anonKey) {
    return jsonResponse({ error: "Service is not configured." }, 500, corsHeaders);
  }

  if (!authorization || !/^Bearer\s+\S+/i.test(authorization)) {
    return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await callerClient.auth.getUser();
  if (error || !data.user) {
    return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders);
  }

  return {
    callerClient,
    user: data.user,
    authorization,
    supabaseUrl,
    anonKey,
  };
}

export async function requireAdminUser(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<AdminContext | Response> {
  const auth = await requireAuthenticatedUser(req, corsHeaders);
  if (auth instanceof Response) return auth;

  if (!auth.user.email) {
    return jsonResponse({ error: "Unauthorized." }, 401, corsHeaders);
  }

  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceRoleKey) {
    console.error("[edge-auth] SUPABASE_SERVICE_ROLE_KEY is missing.");
    return jsonResponse({ error: "Service is not configured." }, 500, corsHeaders);
  }

  const adminClient = createClient(auth.supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const normalizedEmail = auth.user.email.toLowerCase();
  const { data: userById, error: idError } = await adminClient
    .from("users")
    .select("id,email,role")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (idError) throw idError;

  let appUser = userById?.email?.toLowerCase() === normalizedEmail ? userById : null;
  if (!appUser) {
    const escapedEmail = escapeLikePattern(auth.user.email);
    const { data: matches, error: lookupError } = await adminClient
      .from("users")
      .select("id,email,role")
      .ilike("email", escapedEmail)
      .limit(2);
    if (lookupError) throw lookupError;

    appUser = matches?.length === 1 && matches[0].email?.toLowerCase() === normalizedEmail
      ? matches[0]
      : null;
  }

  if (appUser?.role !== "Admin") {
    return jsonResponse({ error: "Admin access is required." }, 403, corsHeaders);
  }

  return {
    ...auth,
    adminClient,
    appUser,
  };
}
