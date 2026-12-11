"use client";

import { FormEvent, useState } from "react";

import { authClient } from "@/lib/auth-client";

export function ChangePasswordForm() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");

    const form = new FormData(event.currentTarget);

    const currentPassword = String(
      form.get("currentPassword") || ""
    );

    const newPassword = String(
      form.get("newPassword") || ""
    );

    const confirmPassword = String(
      form.get("confirmPassword") || ""
    );

    if (newPassword.length < 8) {
      setMessage(
        "New password must be at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setMessage(
        "Your new password must be different from your current password."
      );
      return;
    }

    setLoading(true);

    try {
      const { error } =
        await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: true,
        });

      if (error) {
        setMessage(
          error.message ||
            "Unable to change password."
        );
        return;
      }

      setMessage("Password changed successfully.");

      event.currentTarget.reset();
    } catch (error) {
      console.error(
        "Password change failed:",
        error
      );

      setMessage("Unable to change password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="change-password-form"
      onSubmit={submit}
    >
      <label>
        Current Password
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </label>

      <label>
        New Password
        <input
          type="password"
          name="newPassword"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>

      <label>
        Confirm New Password
        <input
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>

      <button
        type="submit"
        className="btn"
        disabled={loading}
      >
        {loading
          ? "Changing Password..."
          : "Change Password"}
      </button>

      {message && (
        <div
          className="form-message"
          role="status"
        >
          {message}
        </div>
      )}
    </form>
  );
}