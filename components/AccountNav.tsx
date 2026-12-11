"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

type AccountNavProps = {
  loggedIn: boolean;
};

export function AccountNav({
  loggedIn,
}: AccountNavProps) {
  const router = useRouter();

  async function logout() {
    await authClient.signOut();

    router.push("/");
    router.refresh();
  }

  if (!loggedIn) {
    return (
      <div className="account-nav">
        <Link href="/login">
          Log In
        </Link>

        <Link className="btn" href="/signup">
          Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="account-nav">
      <Link href="/account">
        My Account
      </Link>

      <button
        type="button"
        className="account-logout"
        onClick={logout}
      >
        Log Out
      </button>
    </div>
  );
}