# Supported Responses API starter (December 2026)

The original Assistants API endpoints in the `app/api/assistants` and legacy examples were retired on August 26, 2026. They are retained **only for historical reference**.

A supported **basic text chat** example is available in the homepage and `POST /api/responses`:
- Server-only environment: `OPENAI_API_KEY` and optional `OPENAI_MODEL`.
- Requests accept `{"input":"..." }` and return `{"answer":"..." }`.
- The handler uses the Responses API, disables storage of response state, validates input, and does not return secrets or upstream error bodies.
- It defaults to **disabled in production**. Do not set `ALLOW_PUBLIC_RESPONSES_DEMO=true` until an authenticated user session, rate limits, and cost controls are implemented. Never expose OPENAI_API_KEY to client code.

The historical Function Calling and File Search examples are **not yet migrated**. Reimplement them with Responses tools and Conversations when requirements are confirmed. Do not claim full feature parity.
Official guide: https://developers.openai.com/api/docs/assistants/migration
