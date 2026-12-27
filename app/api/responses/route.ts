/** Server-side Responses starter. Production requests remain disabled by default.
 * Do not automatically retry ambiguous failures: duplicate generations incur charges.
 */
export const runtime = "nodejs";
const MAX_BODY_BYTES = 16_384;
type OutputPart = { type?: string; text?: string; refusal?: string };
type OutputItem = { type?: string; content?: OutputPart[] };

async function readBoundedJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    throw new RangeError("Request body exceeds size limit");
  }
  if (!request.body) throw new SyntaxError("Expected JSON body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let raw = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) throw new RangeError("Request body exceeds size limit");
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  return JSON.parse(raw);
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PUBLIC_RESPONSES_DEMO !== "true") {
    return Response.json({ error: "Demo disabled in production; add authentication, rate limits and cost controls before enabling." }, { status: 503 });
  }
  // Reject browser cross-origin requests and non-JSON form-style bodies before
  // any upstream request. The production demo gate above remains unchanged.
  const origin = request.headers.get("origin");
  if (origin !== null && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Cross-origin requests are not allowed" }, { status: 403 });
  }
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return Response.json({ error: "Expected application/json" }, { status: 415 });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "OPENAI_API_KEY is not configured" }, { status: 503 });

  let body: unknown;
  try { body = await readBoundedJson(request); }
  catch (error) {
    return Response.json({ error: error instanceof RangeError ? "Request body too large" : "Expected valid JSON input" },
      { status: error instanceof RangeError ? 413 : 400 });
  }
  const input = typeof body === "object" && body !== null && "input" in body
    ? (body as { input: unknown }).input : null;
  if (typeof input !== "string" || input.trim().length < 1 || input.length > 8000) {
    return Response.json({ error: "input must be a nonempty string of at most 8000 characters" }, { status: 400 });
  }
  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini", input: input.trim(), store: false }),
      signal: AbortSignal.timeout(30_000),
      redirect: "error",
    });
    if (!upstream.ok) {
      console.error("Responses upstream returned non-success status", { status: upstream.status });
      return Response.json({ error: "Model request failed", upstream_status: upstream.status }, { status: 502 });
    }
    const result = await upstream.json() as { output?: OutputItem[]; output_text?: string };
    const parts = (result.output ?? []).flatMap(item => item.content ?? []);
    const answer = result.output_text || parts.filter(part => part.type === "output_text" && typeof part.text === "string")
      .map(part => part.text).join("\n");
    const refusal = parts.filter(part => part.type === "refusal" && typeof part.refusal === "string")
      .map(part => part.refusal).join("\n");
    if (!answer && !refusal) {
      console.error("Responses upstream returned no displayable text");
      return Response.json({ error: "No text output was returned" }, { status: 502 });
    }
    return Response.json({ answer: answer || refusal });
  } catch (error) {
    console.error("Responses upstream transport or parse failure", {
      category: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json({ error: "OpenAI service is temporarily unavailable; do not automatically retry ambiguous requests" }, { status: 502 });
  }
}
