import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { hasRole } from "@/lib/permissions";

export default async function MemberPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (
    !hasRole(
      currentUser.user.role,
      "MEMBER"
    )
  ) {
    redirect("/account");
  }

  return (
    <section className="page-hero">
      <div className="wrap">
        <div className="eyebrow">
          Members Only
        </div>

        <h1 className="page-title">
          Member Area
        </h1>

        <p>
          Exclusive content and features for
          Manosphere members.
        </p>
      </div>
    </section>
  );
}