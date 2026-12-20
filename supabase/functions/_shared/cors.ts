const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "capacitor://localhost",
  "https://localhost",
  "ionic://localhost",
];

function parseConfiguredOrigins(): string[] {
  const rawList = [
    Deno.env.get("ALLOWED_ORIGINS") ?? "",
    Deno.env.get("SITE_URL") ?? "",
    Deno.env.get("PUBLIC_SITE_URL") ?? "",
  ]
    .join(",")
    .split(",")
    .map((entry) => entry.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...rawList]));
}

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, "");
  const allowed = parseConfiguredOrigins();
  if (allowed.includes(normalized)) return true;

  try {
    const parsed = new URL(normalized);
    if (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function buildCorsHeaders(
  req: Request,
  options: { methods?: string; headers?: string } = {},
): Record<string, string> {
  const origin = req.headers.get("Origin");
  const allowedOrigin = origin && isAllowedOrigin(origin)
    ? origin.trim().replace(/\/+$/, "")
    : "";

  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      options.headers ?? "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": options.methods ?? "POST, OPTIONS",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
  };

  if (allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
  }

  return headers;
}

export function handleCorsPreflight(
  req: Request,
  corsHeaders: Record<string, string>,
): Response | null {
  const origin = req.headers.get("Origin");
  if (origin && !isAllowedOrigin(origin)) {
    return jsonResponse({ error: "Origin not allowed." }, 403, corsHeaders);
  }
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 204, headers: corsHeaders });
  }
  return null;
}

export function jsonResponse(
  body: Record<string, unknown> | unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}
