"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { authClient } from "@/lib/auth-client";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!token) {
      setMessage(
        "This password reset link is missing or invalid."
      );
      return;
    }

    const form = new FormData(
      event.currentTarget
    );

    const password = String(
      form.get("password") || ""
    );

    const confirmPassword = String(
      form.get("confirmPassword") || ""
    );

    if (password.length < 8) {
      setMessage(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage(
        "Passwords do not match."
      );
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } =
        await authClient.resetPassword({
          newPassword: password,
          token,
        });

      if (error) {
        setMessage(
          error.message ||
            "Unable to reset password."
        );
        return;
      }

      setMessage(
        "Password reset successfully."
      );

      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (error) {
      console.error(
        "Password reset failed:",
        error
      );

      setMessage(
        "Unable to reset password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="eyebrow">
          Account Recovery
        </div>

        <h1>Reset Password</h1>

        {!token ? (
          <>
            <p className="auth-description">
              This password reset link is
              invalid or incomplete.
            </p>

            <Link
              href="/forgot-password"
              className="btn"
            >
              Request New Link
            </Link>
          </>
        ) : (
          <form
            className="auth-form"
            onSubmit={submit}
          >
            <label>
              New Password
              <input
                type="password"
                name="password"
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
                ? "Resetting..."
                : "Reset Password"}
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
        )}
      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="auth-page">
          <div className="auth-card">
            <p>Loading...</p>
          </div>
        </section>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}