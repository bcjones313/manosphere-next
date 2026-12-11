"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationEmail, setVerificationEmail] =
    useState("");

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setVerificationEmail("");

    const form = new FormData(event.currentTarget);

    const email = String(
      form.get("email") || ""
    ).trim();

    const password = String(
      form.get("password") || ""
    );

    try {
      const { error } =
        await authClient.signIn.email({
          email,
          password,
        });

      if (error) {
        const errorMessage =
          error.message || "Unable to log in.";

        setMessage(errorMessage);

        const normalizedMessage =
          errorMessage.toLowerCase();

        if (
          normalizedMessage.includes("verify") ||
          normalizedMessage.includes("verification")
        ) {
          setVerificationEmail(email);
        }

        return;
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Login failed:", error);
      setMessage("Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  async function resendVerification() {
    if (!verificationEmail) {
      return;
    }

    setMessage("");
    setLoading(true);

    try {
      const { error } =
        await authClient.sendVerificationEmail({
          email: verificationEmail,
          callbackURL: "/account",
        });

      if (error) {
        setMessage(
          error.message ||
            "Unable to resend verification email."
        );
        return;
      }

      setMessage(
        "A new verification email has been sent."
      );
    } catch (error) {
      console.error(
        "Verification email resend failed:",
        error
      );

      setMessage(
        "Unable to resend verification email."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-hero">
      <div className="wrap narrow">
        <div className="eyebrow">
          Welcome Back
        </div>

        <h1 className="page-title">
          Log In
        </h1>

        <p>
          Access your account and member features.
        </p>

        <form
          className="account-form"
          onSubmit={submit}
        >
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
            />
          </label>

          <button
            type="submit"
            className="btn"
            disabled={loading}
          >
            {loading
              ? "Logging In..."
              : "Log In"}
          </button>
        </form>

        {message && (
          <div
            className="form-message error"
            role="alert"
          >
            {message}
          </div>
        )}

        {verificationEmail && (
          <button
            type="button"
            className="auth-secondary-button"
            onClick={resendVerification}
            disabled={loading}
          >
            {loading
              ? "Sending..."
              : "Resend Verification Email"}
          </button>
        )}

        <p className="account-switch">
          <Link href="/forgot-password">
            Forgot Password?
          </Link>
        </p>

        <p className="account-switch">
          Don&apos;t have an account?{" "}
          <Link href="/signup">
            Create one
          </Link>
        </p>
      </div>
    </section>
  );
}