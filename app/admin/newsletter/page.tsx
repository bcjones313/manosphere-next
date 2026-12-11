import { redirect } from "next/navigation";
import { NewsletterSubscriberTable } from "@/components/NewsletterSubscriberTable";
import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminNewsletterPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!isAdmin(currentUser.user.role)) {
    redirect("/account");
  }

  const subscribers =
    await prisma.newsletterSubscriber.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

  const activeCount = subscribers.filter(
    (subscriber) => subscriber.active
  ).length;

  const inactiveCount =
    subscribers.length - activeCount;

  return (
    <section className="admin-newsletter-page">
      <div className="wrap">
        <div className="eyebrow">
          Administration
        </div>

        <h1 className="page-title">
          Newsletter Subscribers
        </h1>

        <p className="admin-page-description">
          Review newsletter signups and subscriber
          status.
        </p>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Total Subscribers</span>
            <strong>{subscribers.length}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Active</span>
            <strong>{activeCount}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Inactive</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>

<div className="newsletter-admin-actions">
  <a
    href="/api/admin/newsletter/export"
    className="btn"
  >
    Export CSV
  </a>
</div>

<NewsletterSubscriberTable
  subscribers={subscribers.map(
    (subscriber) => ({
      id: subscriber.id,
      email: subscriber.email,
      active: subscriber.active,
      createdAt:
        subscriber.createdAt.toISOString(),
    })
  )}
/>
      </div>
    </section>
  );
}