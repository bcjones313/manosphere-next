"use client";

import { useState } from "react";
import Link from "next/link";

type SaveArticleButtonProps = {
  articleId: string;
  initialSaved: boolean;
  loggedIn: boolean;
};

export function SaveArticleButton({
  articleId,
  initialSaved,
  loggedIn,
}: SaveArticleButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  if (!loggedIn) {
    return (
      <div className="save-card">
        <div className="save-icon">☆</div>

        <div className="save-copy">
          <strong>Save this story</strong>
          <span>
            Keep articles you want to come back to.
          </span>
        </div>

        <Link href="/login" className="save-action">
          Log in
        </Link>
      </div>
    );
  }

  async function toggleSave() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/saved-articles", {
        method: saved ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          articleId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Something went wrong.");
        return;
      }

      setSaved(data.saved);
    } catch (error) {
      console.error("Saved article request failed:", error);
      setMessage("Unable to update saved article.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`save-card${saved ? " saved" : ""}`}>
      <div className="save-icon">
        {saved ? "★" : "☆"}
      </div>

      <div className="save-copy">
        <strong>
          {saved ? "Saved to your reading list" : "Save this story"}
        </strong>

        <span>
          {saved
            ? "You can find it anytime in My Account."
            : "Build your own reading list for later."}
        </span>
      </div>

      <button
        type="button"
        className="save-action"
        onClick={toggleSave}
        disabled={loading}
      >
        {loading
          ? "Updating..."
          : saved
            ? "Remove"
            : "Save"}
      </button>

      {message && (
        <div className="save-message">
          {message}
        </div>
      )}
    </div>
  );
}