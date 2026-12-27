# OpenAI Responses API starter

A small Next.js text-chat starter using the supported OpenAI Responses API. The legacy Assistants API samples remain in the repository for historical reference only. All legacy `/api/assistants/*` methods and `/api/files/[fileId]` are explicitly disabled with HTTP 410, so they cannot use the server's API key or expose files.

## Local setup

Use Node.js 22 (as in CI). This starter uses Next.js 16 and React 19. For verification: `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm audit --package-lock-only`. Tests use mocked upstream requests and do not require credentials or make model calls.

```shell
git clone https://github.com/Dodgeqtr/openai-assistants-quickstart.git
cd openai-assistants-quickstart
npm ci
```

Add `OPENAI_API_KEY` to your local `.env.local` (never commit it). Optionally set `OPENAI_MODEL`. Run `npm run dev` and visit http://localhost:3000.

The homepage talks to the server-side `POST /api/responses` route, accepting JSON `{"input":"hello"}` and returning `{"answer":"..."}`. The body limit is 16 KiB, and input is limited to 8,000 characters. The Responses API request sets `store: false`. All secrets remain server-side. Cross-origin browser requests and non-JSON content types are rejected; these controls are not a substitute for authentication.

**Production protection:** The demo is disabled by default in production. Do not enable `ALLOW_PUBLIC_RESPONSES_DEMO=true` on a publicly reachable deployment until authentication, rate limiting, per-user budgets and abuse controls are implemented. It is not an authenticated production service.

**Billing and retries:** Each accepted request may incur API charges. Do **not** automatically retry requests that time out or otherwise have ambiguous outcomes: a previous generation may have succeeded and a retry could duplicate charges. A durable idempotency store and authenticated user limits should be added before enabling production access.

**Legacy examples:** The `/examples/basic-chat`, `/examples/function-calling`, `/examples/file-search` and former `/api/assistants/*` handlers use the retired Assistants API; they are archived and should not be treated as functional. Function calling, file search and streaming have not been migrated.

See [RESPONSES_MIGRATION.md](RESPONSES_MIGRATION.md) and the [official migration guide](https://developers.openai.com/api/docs/assistants/migration).
