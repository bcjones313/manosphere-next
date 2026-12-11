"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  connectionId: string;
};

export function ConnectionRequestActions({
  connectionId,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function respond(
    action: "ACCEPT" | "DECLINE"
  ) {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/network/requests/${connectionId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            action,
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
            "Unable to update request."
        );
        return;
      }

      router.refresh();
    } catch {
      setMessage(
        "Unable to update request."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="network-actions">
      <button
        className="btn"
        type="button"
        disabled={loading}
        onClick={() =>
          respond("ACCEPT")
        }
      >
        Accept
      </button>

      <button
        className="btn btn-secondary"
        type="button"
        disabled={loading}
        onClick={() =>
          respond("DECLINE")
        }
      >
        Decline
      </button>

      {message && (
        <span className="form-message">
          {message}
        </span>
      )}
    </div>
  );
}