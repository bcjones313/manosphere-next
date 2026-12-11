"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  articleId: string;
  loggedIn: boolean;
};

export function ArticleCommentForm({
  articleId,
  loggedIn,
}: Props) {
  const router = useRouter();

  const [body, setBody] = useState("");
  const [loading, setLoading] =
    useState(false);
  const [message, setMessage] =
    useState("");

  async function submitComment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!loggedIn) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/articles/${articleId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            body,
          }),
        }
      );

      const text = await response.text();

      let data: {
        error?: string;
      } = {};

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          setMessage(
            `Server returned ${response.status}.`
          );
          return;
        }
      }

      if (!response.ok) {
        setMessage(
          data.error ||
            "Unable to post comment."
        );
        return;
      }

      setBody("");
      router.refresh();
    } catch {
      setMessage(
        "Unable to post comment."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="comment-form"
      onSubmit={submitComment}
    >
      <label htmlFor="article-comment">
        Join the discussion
      </label>

      <textarea
        id="article-comment"
        value={body}
        maxLength={2000}
        rows={5}
        disabled={!loggedIn || loading}
        placeholder={
          loggedIn
            ? "Share your perspective..."
            : "Sign in to join the discussion."
        }
        onChange={(event) =>
          setBody(event.target.value)
        }
      />

      <div className="comment-form-footer">
        <span>
          {body.length}/2000
        </span>

        <button
          type="submit"
          className="btn"
          disabled={
            loading ||
            !loggedIn ||
            !body.trim()
          }
        >
          {loading
            ? "Posting..."
            : "Post Comment"}
        </button>
      </div>

      {!loggedIn && (
        <button
          type="button"
          className="comment-signin-link"
          onClick={() =>
            router.push("/login")
          }
        >
          Sign in to comment
        </button>
      )}

      {message && (
        <p className="form-message">
          {message}
        </p>
      )}
    </form>
  );
}