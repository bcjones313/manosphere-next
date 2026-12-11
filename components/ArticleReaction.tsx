"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Reaction = "AGREE" | "DISAGREE";

type Props = {
  articleId: string;
  initialAgreeCount: number;
  initialDisagreeCount: number;
  initialReaction: Reaction | null;
  loggedIn: boolean;
};

export function ArticleReaction({
  articleId,
  initialAgreeCount,
  initialDisagreeCount,
  initialReaction,
  loggedIn,
}: Props) {
  const router = useRouter();

  const [agreeCount, setAgreeCount] =
    useState(initialAgreeCount);

  const [disagreeCount, setDisagreeCount] =
    useState(initialDisagreeCount);

  const [reaction, setReaction] =
    useState<Reaction | null>(initialReaction);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function react(type: Reaction) {
    if (!loggedIn) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/articles/${articleId}/reaction`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            type,
          }),
        }
      );

      const text = await response.text();

      let data: {
        error?: string;
        agreeCount?: number;
        disagreeCount?: number;
        userReaction?: Reaction | null;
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
            "Unable to save reaction."
        );
        return;
      }

      setAgreeCount(
        data.agreeCount ?? agreeCount
      );

      setDisagreeCount(
        data.disagreeCount ?? disagreeCount
      );

      setReaction(
        data.userReaction ?? null
      );
    } catch {
      setMessage(
        "Unable to save reaction."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="article-reaction">
      <div className="article-reaction-heading">
        <span className="eyebrow">
          Reader Reaction
        </span>

        <h3>
          What’s your take?
        </h3>
      </div>

      <div className="article-reaction-buttons">
        <button
          type="button"
          className={
            reaction === "AGREE"
              ? "reaction-button active"
              : "reaction-button"
          }
          disabled={loading}
          onClick={() => react("AGREE")}
        >
          Agree
          <span>{agreeCount}</span>
        </button>

        <button
          type="button"
          className={
            reaction === "DISAGREE"
              ? "reaction-button active"
              : "reaction-button"
          }
          disabled={loading}
          onClick={() => react("DISAGREE")}
        >
          Disagree
          <span>{disagreeCount}</span>
        </button>
      </div>

      {!loggedIn && (
        <p className="reaction-login-note">
          Sign in to add your reaction.
        </p>
      )}

      {message && (
        <p className="form-message">
          {message}
        </p>
      )}
    </div>
  );
}