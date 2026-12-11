"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function DeleteAccountForm() {
  const router = useRouter();

  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (confirmation !== "DELETE") {
      setMessage('Type "DELETE" to confirm.');
      return;
    }

    setLoading(true);
    setMessage("");

    try {
const response = await fetch("/api/account/delete", {
  method: "DELETE",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    confirmation,
  }),
});

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.error || "Unable to delete account."
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Account deletion failed:", error);

      setMessage("Unable to delete account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="delete-account-form"
      onSubmit={submit}
    >
      <p>
        This permanently deletes your account and
        associated account data.
      </p>

      <label>
        Type <strong>DELETE</strong> to confirm
        <input
          type="text"
          value={confirmation}
          onChange={(event) =>
            setConfirmation(event.target.value)
          }
          autoComplete="off"
        />
      </label>

      <button
        type="submit"
        className="danger-button"
        disabled={
          loading || confirmation !== "DELETE"
        }
      >
        {loading
          ? "Deleting Account..."
          : "Delete My Account"}
      </button>

      {message && (
        <div
          className="form-message error"
          role="alert"
        >
          {message}
        </div>
      )}
    </form>
  );
}