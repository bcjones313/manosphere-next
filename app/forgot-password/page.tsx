"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const formElement = event.currentTarget;
  const form = new FormData(formElement);
  const email = String(form.get("email") || "").trim();

  setLoading(true);
  setMessage("");

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });

      if (error) {
        setMessage(
          error.message || "Unable to send reset email."
        );
        return;
      }

      setMessage(
        "If an account exists for that email, a password reset link has been sent."
      );

formElement.reset();
    } catch (error) {
      console.error("Password reset request failed:", error);

      setMessage(
        "Unable to send reset email. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="eyebrow">Account Recovery</div>

        <h1>Forgot Password?</h1>

        <p className="auth-description">
          Enter your email address and we&apos;ll send
          you a link to reset your password.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label>
            Email Address
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
            />
          </label>

          <button
            type="submit"
            className="btn"
            disabled={loading}
          >
            {loading
              ? "Sending..."
              : "Send Reset Link"}
          </button>

          {message && (
            <div className="form-message" role="status">
              {message}
            </div>
          )}
        </form>

        <p className="auth-footer">
          Remember your password?{" "}
          <Link href="/login">
            Back to Log In
          </Link>
        </p>
      </div>
    </section>
  );
}