import { redirect } from "next/navigation";

import { AdminUserTable } from "@/components/AdminUserTable";
import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminUsersPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isAdmin(currentUser.user.role)) {
    redirect("/account");
  }

  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      emailVerified: true,
      createdAt: true,
    },
  });

  return (
    <section className="admin-users-page">
      <div className="wrap">
        <div className="eyebrow">
          Administration
        </div>

        <h1 className="page-title">
          Manage Users
        </h1>

        <p className="admin-page-description">
          Search registered users, review verification
          status, and manage account roles.
        </p>

<div className="admin-user-actions">
  <a
    href="/api/admin/users/export"
    className="btn"
  >
    Export Users CSV
  </a>
</div>
        <AdminUserTable
          currentUserId={currentUser.user.id}
          users={users.map((user) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            emailVerified: user.emailVerified,
            createdAt: user.createdAt.toISOString(),
          }))}
        />
      </div>
    </section>
  );
}