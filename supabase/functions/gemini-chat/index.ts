// Edge Function: proxy to Google Gemini so the API key stays server-side.
// Set GEMINI_API_KEY in Supabase Dashboard → Project Settings → Edge Functions → Secrets.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { buildCorsHeaders, handleCorsPreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAuthenticatedUser } from "../_shared/auth.ts";

const MAX_PROMPT_LENGTH = 16000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const requestCounts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const entry = requestCounts.get(userId);
  if (!entry || now >= entry.resetAt) {
    requestCounts.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

serve(async (req: Request) => {
  const corsHeaders = buildCorsHeaders(req, {
    methods: "POST, OPTIONS",
    headers: "authorization, x-client-info, apikey, content-type, x-customer-auth",
  });
  const preflight = handleCorsPreflight(req, corsHeaders);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, corsHeaders);
  }

  const auth = await requireAuthenticatedUser(req, corsHeaders);
  if (auth instanceof Response) return auth;

  if (isRateLimited(auth.user.id)) {
    return jsonResponse(
      { error: "Terlalu banyak permintaan. Coba lagi dalam satu menit." },
      429,
      corsHeaders,
    );
  }

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    console.error("[gemini-chat] GEMINI_API_KEY is not configured.");
    return jsonResponse({ error: "AI service is not configured." }, 500, corsHeaders);
  }

  try {
    const body = await req.json().catch(() => null) as {
      prompt?: unknown;
      messages?: Array<{ role?: unknown; content?: unknown }>;
    } | null;

    const rawPrompt = typeof body?.prompt === "string"
      ? body.prompt
      : Array.isArray(body?.messages)
        ? body.messages
            .filter((m) => m && typeof m.content === "string")
            .map((m) => `${typeof m.role === "string" ? m.role : "user"}: ${m.content}`)
            .join("\n")
        : "";

    const prompt = rawPrompt.trim();
    if (!prompt) {
      return jsonResponse({ error: "prompt or messages required." }, 400, corsHeaders);
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return jsonResponse(
        { error: `Prompt exceeds maximum length (${MAX_PROMPT_LENGTH} characters).` },
        400,
        corsHeaders,
      );
    }

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`[gemini-chat] Upstream Gemini error (${res.status}):`, errorText);
      const clientStatus = res.status === 429 ? 429 : 502;
      return jsonResponse(
        { error: clientStatus === 429 ? "Layanan AI sedang sibuk." : "Gagal menghubungi layanan AI." },
        clientStatus,
        corsHeaders,
      );
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!text) {
      console.warn("[gemini-chat] Gemini returned empty text.");
    }

    return jsonResponse({ text }, 200, corsHeaders);
  } catch (error) {
    console.error("[gemini-chat] Request failed:", error);
    return jsonResponse({ error: "Gagal memproses permintaan AI." }, 500, corsHeaders);
  }
});
