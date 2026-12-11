"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type RemoveSavedButtonProps = {
  articleId: string;
};

export function RemoveSavedButton({
  articleId,
}: RemoveSavedButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function removeArticle() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/saved-articles", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          articleId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Unable to remove article.");
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Remove saved article failed:", error);
      setMessage("Unable to remove article.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="saved-card-actions">
      <button
        type="button"
        className="remove-saved-button"
        onClick={removeArticle}
        disabled={loading}
      >
        {loading ? "Removing..." : "Remove"}
      </button>

      {message && (
        <span className="save-message">
          {message}
        </span>
      )}
    </div>
  );
}