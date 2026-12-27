import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { POST } from "../app/api/responses/route.ts";

const keys = ["NODE_ENV", "ALLOW_PUBLIC_RESPONSES_DEMO", "OPENAI_API_KEY", "OPENAI_MODEL"];
const originalEnv = Object.fromEntries(keys.map(key => [key, process.env[key]]));
const originalFetch = globalThis.fetch;
let calls = [];

beforeEach(() => {
  process.env.NODE_ENV = "test";
  delete process.env.ALLOW_PUBLIC_RESPONSES_DEMO;
  process.env.OPENAI_API_KEY = "synthetic-test-value-not-a-credential";
  process.env.OPENAI_MODEL = "synthetic-test-model";
  calls = [];
  // Never contact any real service, even if an actual environment key exists.
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({
      output: [{ content: [{ type: "output_text", text: "synthetic response" }] }],
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of keys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

function request(body = '{"input":"  hello  "}', headers = {}) {
  return new Request("http://localhost:3000/api/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
  });
}

test("production requests fail closed by default", async () => {
  process.env.NODE_ENV = "production";
  const response = await POST(request());
  assert.equal(response.status, 503);
  assert.equal(calls.length, 0);
});

test("missing key never attempts upstream", async () => {
  delete process.env.OPENAI_API_KEY;
  assert.equal((await POST(request())).status, 503);
  assert.equal(calls.length, 0);
});

test("cross-origin browser request is denied before upstream", async () => {
  const response = await POST(request(undefined, { Origin: "https://unrelated.invalid" }));
  assert.equal(response.status, 403);
  assert.equal(calls.length, 0);
});

test("simple form-style requests are rejected", async () => {
  const response = await POST(request(undefined, { "Content-Type": "text/plain" }));
  assert.equal(response.status, 415);
  assert.equal(calls.length, 0);
});

test("invalid JSON and empty input are rejected", async () => {
  assert.equal((await POST(request("{"))).status, 400);
  assert.equal((await POST(request('{"input":"   "}'))).status, 400);
  assert.equal(calls.length, 0);
});

test("actual streamed oversized body is rejected", async () => {
  assert.equal((await POST(request(JSON.stringify({ input: "x".repeat(20_000) })))).status, 413);
  assert.equal(calls.length, 0);
});

test("valid same-origin JSON goes only to the fixed HTTPS endpoint", async () => {
  const response = await POST(request(undefined, { Origin: "http://localhost:3000" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { answer: "synthetic response" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.openai.com/v1/responses");
  assert.equal(calls[0].init.redirect, "error");
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    model: "synthetic-test-model", input: "hello", store: false,
  });
});

test("upstream redirect or transport failure does not automatically retry", async () => {
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    assert.equal(init.redirect, "error");
    throw new TypeError("synthetic redirect failure");
  };
  assert.equal((await POST(request())).status, 502);
  assert.equal(calls.length, 1);
});
