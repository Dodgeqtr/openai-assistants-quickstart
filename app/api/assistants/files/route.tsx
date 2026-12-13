// Legacy file upload, listing and deletion endpoints have been retired.
// Keep historical examples, but never access OpenAI or mutate files here.
export const runtime = "nodejs";
const retired = () => Response.json(
  { error: "Legacy Assistants file API retired. Use the Responses starter." },
  { status: 410, headers: { "Cache-Control": "no-store" } },
);
export { retired as GET, retired as POST, retired as DELETE };
