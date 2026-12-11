import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isAdmin(currentUser.user.role)) {
    redirect("/account");
  }

  const [
    totalUsers,
    verifiedUsers,
    newsletterSubscribers,
    savedArticles,
  ] = await Promise.all([
    prisma.user.count(),

    prisma.user.count({
      where: {
        emailVerified: true,
      },
    }),

    prisma.newsletterSubscriber.count({
      where: {
        active: true,
      },
    }),

    prisma.savedArticle.count(),
  ]);

  return (
    <section className="admin-dashboard">
      <div className="wrap">
        <div className="eyebrow">
          Administration
        </div>

        <h1 className="page-title">
          Admin Dashboard
        </h1>

        <p className="admin-page-description">
          Manage members, content, subscribers, and
          administrative tools for The Manosphere.
        </p>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Total Users</span>
            <strong>{totalUsers}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Verified Users</span>
            <strong>{verifiedUsers}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Newsletter Subscribers</span>
            <strong>{newsletterSubscribers}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Saved Articles</span>
            <strong>{savedArticles}</strong>
          </div>
        </div>

        <div className="admin-tools-grid">
          <Link
            href="/admin/users"
            className="admin-tool-card"
          >
            <div className="eyebrow">
              Members
            </div>

            <h2>
              Manage Users
            </h2>

            <p>
              Review registered users, verification
              status, and account roles.
            </p>

            <span>
              Open User Management →
            </span>
          </Link>

          <Link
            href="/studio"
            className="admin-tool-card"
          >
            <div className="eyebrow">
              Editorial
            </div>

            <h2>
              Manage Content
            </h2>

            <p>
              Create and manage articles, authors,
              categories, research, and other content.
            </p>

            <span>
              Open Sanity Studio →
            </span>
          </Link>

          <Link
            href="/admin/newsletter"
            className="admin-tool-card"
          >
            <div className="eyebrow">
              Audience
            </div>

            <h2>
              Newsletter
            </h2>

            <p>
              Review active newsletter subscribers
              and audience growth.
            </p>

            <span>
              Manage Subscribers →
            </span>
          </Link>

          <Link
            href="/account"
            className="admin-tool-card"
          >
            <div className="eyebrow">
              Account
            </div>

            <h2>
              My Account
            </h2>

            <p>
              Return to your profile, security,
              membership, and saved articles.
            </p>

            <span>
              Open Account →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}