/** Modern, server-side Responses API starter.
 * Production is disabled by default until this demo is protected by auth/rate limits.
 */
export const runtime = "nodejs";

type OutputPart = { type?: string; text?: string };
type OutputItem = { type?: string; content?: OutputPart[] };

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return Response.json({ error: "OPENAI_API_KEY is not configured" }, { status: 503 });
  }

  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PUBLIC_RESPONSES_DEMO !== "true") {
    return Response.json({ error: "Public AI demo is disabled in production; add authentication before enabling." }, { status: 503 });
  }

  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Expected JSON input" }, { status: 400 }); }

  const input = typeof body === "object" && body !== null && "input" in body
    ? (body as { input: unknown }).input
    : null;
  if (typeof input !== "string" || input.trim().length < 1 || input.length > 8000) {
    return Response.json({ error: "input must be a nonempty string of at most 8000 characters" }, { status: 400 });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini", input: input.trim(), store: false }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!upstream.ok) {
      return Response.json({ error: "Model request failed", upstream_status: upstream.status }, { status: 502 });
    }
    const result = await upstream.json() as { output?: OutputItem[]; output_text?: string };
    const text = result.output_text ??
      (result.output ?? []).flatMap(item => item.content ?? [])
        .filter(part => part.type === "output_text" && typeof part.text === "string")
        .map(part => part.text).join("\n");
    if (!text) return Response.json({ error: "No text output was returned" }, { status: 502 });
    return Response.json({ answer: text });
  } catch {
    return Response.json({ error: "OpenAI service is temporarily unavailable" }, { status: 502 });
  }
}
