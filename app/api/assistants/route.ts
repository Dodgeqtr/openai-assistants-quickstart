// Archived Assistants API sample: this endpoint is intentionally disabled.
// This route must never access the configured OpenAI key or legacy files.
// Use POST /api/responses for the protected-by-default text demo instead.
export const runtime = "nodejs";

const retired = () => Response.json(
  { error: "Legacy Assistants API endpoint retired. Use /api/responses." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);

export { retired as GET, retired as POST, retired as PUT, retired as PATCH, retired as DELETE };
