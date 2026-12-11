import { redirect } from "next/navigation";

import { DeleteAccountForm } from "@/components/DeleteAccountForm";
import { getCurrentUser } from "@/lib/currentUser";

export default async function DeleteAccountPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  return (
    <section className="page-hero">
      <div className="wrap narrow">
        <div className="eyebrow">
          Account Settings
        </div>

        <h1 className="page-title">
          Delete Account
        </h1>

        <p>
          Permanently remove your Manosphere account
          and associated account data.
        </p>

        <div className="delete-account-page-card">
          <DeleteAccountForm />
        </div>
      </div>
    </section>
  );
}