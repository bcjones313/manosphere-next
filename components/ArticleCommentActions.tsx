"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  commentId: string;
  initialBody: string;
  canEdit: boolean;
  canDelete: boolean;
};

export function ArticleCommentActions({
  commentId,
  initialBody,
  canEdit,
  canDelete,
}: Props) {
  const router = useRouter();

  const [editing, setEditing] =
    useState(false);

  const [body, setBody] =
    useState(initialBody);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function saveEdit() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/comments/${commentId}`,
        {
          method: "PATCH",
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
            "Unable to edit comment."
        );
        return;
      }

      setEditing(false);
      router.refresh();
    } catch {
      setMessage(
        "Unable to edit comment."
      );
    } finally {
      setLoading(false);
    }
  }

  async function removeComment() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/comments/${commentId}`,
        {
          method: "DELETE",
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
            "Unable to remove comment."
        );
        return;
      }

      router.refresh();
    } catch {
      setMessage(
        "Unable to remove comment."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!canEdit && !canDelete) {
    return null;
  }

  return (
    <div className="comment-actions">
      {editing ? (
        <>
          <textarea
            value={body}
            maxLength={2000}
            rows={4}
            disabled={loading}
            onChange={(event) =>
              setBody(event.target.value)
            }
          />

          <div className="comment-action-buttons">
            <button
              type="button"
              className="btn"
              disabled={
                loading || !body.trim()
              }
              onClick={saveEdit}
            >
              Save
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading}
              onClick={() => {
                setBody(initialBody);
                setEditing(false);
              }}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <div className="comment-action-buttons">
          {canEdit && (
            <button
              type="button"
              className="comment-text-button"
              disabled={loading}
              onClick={() =>
                setEditing(true)
              }
            >
              Edit
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              className="comment-text-button danger"
              disabled={loading}
              onClick={removeComment}
            >
              Remove
            </button>
          )}
        </div>
      )}

      {message && (
        <p className="form-message">
          {message}
        </p>
      )}
    </div>
  );
}