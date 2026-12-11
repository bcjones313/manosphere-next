"use client";

import { FormEvent, useState } from "react";

export function Newsletter() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }

      setSuccess(true);
      setMessage(
        data.message || "You are subscribed to The Manosphere newsletter."
      );

      form.reset();
    } catch (error) {
      console.error("Newsletter request failed:", error);
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="newsletter">
      <div className="wrap newsletter">
        <div className="eyebrow newsletter-eyebrow">
          The Weekly Brief
        </div>

        <h2>
          Understand the conversation. Ignore the noise.
        </h2>

        <p>
          Get the week&apos;s strongest stories, research,
          sports, policy, and debates delivered in one concise briefing.
        </p>

        <form className="form" onSubmit={submit}>
          <input
            name="email"
            type="email"
            placeholder="Your email address"
            required
            aria-label="Email address"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Joining..." : "Join the Newsletter"}
          </button>
        </form>

        {message && (
          <div
            className={`form-message ${success ? "success" : "error"}`}
            role="status"
          >
            {message}
          </div>
        )}
      </div>
    </section>
  );
}