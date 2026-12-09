import OpenAI from "openai";

// Next.js evaluates route modules during builds. Create the client only on a
// server request, when the runtime secret is available; never put keys in JS
// delivered to the browser or invent placeholder API keys during CI.
let client: OpenAI | null = null;

export const openai = new Proxy({} as OpenAI, {
  get(_target, property: string | symbol) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY must be configured on the server");
    if (!client) client = new OpenAI({ apiKey: key });
    return Reflect.get(client, property, client);
  },
});
