"use client";

import { useState, type FormEvent } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim() || loading) return;
    setLoading(true);
    setAnswer("");
    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim() }),
      });
      const data = await response.json();
      setAnswer(response.ok ? String(data.answer ?? "") : String(data.error ?? "Request failed"));
    } catch {
      setAnswer("Could not contact the local demo API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.main}>
      <h1>OpenAI Responses API starter</h1>
      <p>This local starter uses the supported Responses API. Set OPENAI_API_KEY on your server.</p>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 640, display: "grid", gap: 12 }}>
        <label htmlFor="prompt">Message</label>
        <textarea id="prompt" value={input} onChange={(e) => setInput(e.target.value)}
          rows={5} maxLength={8000} required placeholder="Ask a question" />
        <button type="submit" disabled={loading}>{loading ? "Working..." : "Send"}</button>
      </form>
      <section aria-live="polite" style={{ width: "100%", maxWidth: 640, whiteSpace: "pre-wrap" }}>
        {answer && <p>{answer}</p>}
      </section>
      <details>
        <summary>Historical Assistants API examples (retired, for archival reference only)</summary>
        <p>The Assistants API was shut down on August 26, 2026. The examples below no longer work as originally written.</p>
        <ul>
          <li><a href="/examples/basic-chat">Legacy basic chat</a></li>
          <li><a href="/examples/function-calling">Legacy function calling</a></li>
          <li><a href="/examples/file-search">Legacy file search</a></li>
        </ul>
      </details>
    </main>
  );
}
