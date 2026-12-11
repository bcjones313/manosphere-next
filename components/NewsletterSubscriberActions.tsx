"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type NewsletterSubscriberActionsProps = {
  subscriberId: string;
  active: boolean;
};

export function NewsletterSubscriberActions({
  subscriberId,
  active,
}: NewsletterSubscriberActionsProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function toggleStatus() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/newsletter/${subscriberId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            active: !active,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.error || "Unable to update subscriber."
        );
        return;
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Subscriber update failed:",
        error
      );

      setMessage("Unable to update subscriber.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="subscriber-actions">
      <button
        type="button"
        className={
          active
            ? "subscriber-action deactivate"
            : "subscriber-action activate"
        }
        onClick={toggleStatus}
        disabled={loading}
      >
        {loading
          ? "Updating..."
          : active
          ? "Deactivate"
          : "Reactivate"}
      </button>

      {message && (
        <span className="form-message">
          {message}
        </span>
      )}
    </div>
  );
}