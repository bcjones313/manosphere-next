"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  targetUserId: string;
  connectionId?: string | null;
  connectionStatus?:
    | "PENDING"
    | "ACCEPTED"
    | "DECLINED"
    | null;
  requestDirection?:
    | "INCOMING"
    | "OUTGOING"
    | null;
  blockedByMe?: boolean;
};

export function NetworkMemberActions({
  targetUserId,
  connectionId = null,
  connectionStatus = null,
  requestDirection = null,
  blockedByMe = false,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function runRequest(
    url: string,
    method: string,
    body?: object
  ) {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(url, {
        method,
        headers: body
          ? {
              "Content-Type":
                "application/json",
            }
          : undefined,
        body: body
          ? JSON.stringify(body)
          : undefined,
      });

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
            "Unable to complete request."
        );
        return;
      }

      router.refresh();
    } catch {
      setMessage(
        "Unable to complete request."
      );
    } finally {
      setLoading(false);
    }
  }

  if (blockedByMe) {
    return (
      <div className="network-actions">
        <button
          type="button"
          className="btn"
          disabled={loading}
          onClick={() =>
            runRequest(
              `/api/network/blocks/${targetUserId}`,
              "DELETE"
            )
          }
        >
          Unblock
        </button>

        {message && (
          <span className="form-message">
            {message}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="network-actions">
      {!connectionStatus ||
      connectionStatus === "DECLINED" ? (
        <button
          type="button"
          className="btn"
          disabled={loading}
          onClick={() =>
            runRequest(
              "/api/network/connections",
              "POST",
              {
                targetUserId,
              }
            )
          }
        >
          Connect
        </button>
      ) : connectionStatus ===
        "PENDING" ? (
        <span className="network-state">
          {requestDirection === "OUTGOING"
            ? "Request Sent"
            : "Request Pending"}
        </span>
      ) : (
        <button
          type="button"
          className="btn btn-secondary"
          disabled={
            loading || !connectionId
          }
          onClick={() =>
            runRequest(
              `/api/network/connections/${connectionId}`,
              "DELETE"
            )
          }
        >
          Remove Connection
        </button>
      )}

      <button
        type="button"
        className="network-block-button"
        disabled={loading}
        onClick={() =>
          runRequest(
            "/api/network/blocks",
            "POST",
            {
              targetUserId,
            }
          )
        }
      >
        Block
      </button>

      {message && (
        <span className="form-message">
          {message}
        </span>
      )}
    </div>
  );
}