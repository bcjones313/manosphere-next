"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const form = new FormData(event.currentTarget);

    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (error) {
      setMessage(error.message || "Unable to create account.");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <section className="page-hero">
      <div className="wrap narrow">
        <div className="eyebrow">Create Account</div>

        <h1 className="page-title">
          Join The Manosphere
        </h1>

        <p>
          Create an account to unlock member features,
          save articles, and build your profile.
        </p>

        <form className="account-form" onSubmit={submit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              required
              autoComplete="name"
            />
          </label>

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
              minLength={8}
              autoComplete="new-password"
            />
          </label>

          <button
            type="submit"
            className="btn"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {message && (
          <div className="form-message error" role="alert">
            {message}
          </div>
        )}

        <p className="account-switch">
          Already have an account?{" "}
          <Link href="/login">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}