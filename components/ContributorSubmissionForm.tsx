"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function ContributorSubmissionForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    const title = String(
      form.get("title") || ""
    ).trim();

    const excerpt = String(
      form.get("excerpt") || ""
    ).trim();

    const body = String(
      form.get("body") || ""
    ).trim();

    if (!title || !body) {
      setMessage(
        "Title and article body are required."
      );
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        "/api/contributor/submissions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            excerpt,
            body,
          }),
        }
      );

      const responseText =
        await response.text();

      let data: {
        success?: boolean;
        error?: string;
      } = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          console.error(
            "Contributor API returned non-JSON:",
            {
              status: response.status,
              contentType:
                response.headers.get(
                  "content-type"
                ),
              responseText,
            }
          );

          setMessage(
            `Submission failed. Server returned ${response.status}. Check the terminal for details.`
          );

          return;
        }
      }

      if (!response.ok) {
        setMessage(
          data.error ||
            `Submission failed. Server returned ${response.status}.`
        );
        return;
      }

      formElement.reset();

      setMessage(
        "Article submitted for editorial review."
      );

      router.refresh();
    } catch (error) {
      console.error(
        "Contributor form error:",
        error
      );

      setMessage(
        "Unable to submit article."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="contributor-form"
      onSubmit={submit}
    >
      <div className="eyebrow">
        New Submission
      </div>

      <label>
        Article Title
        <input
          name="title"
          type="text"
          required
        />
      </label>

      <label>
        Excerpt
        <textarea
          name="excerpt"
          rows={3}
          maxLength={500}
        />
      </label>

      <label>
        Article
        <textarea
          name="body"
          rows={16}
          required
        />
      </label>

      <button
        type="submit"
        className="btn"
        disabled={loading}
      >
        {loading
          ? "Submitting..."
          : "Submit for Review"}
      </button>

      {message && (
        <div className="form-message">
          {message}
        </div>
      )}
    </form>
  );
}