import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/currentUser";
import { canEdit } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminSubmissionsPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!canEdit(currentUser.user.role)) {
    redirect("/account");
  }

  const submissions =
    await prisma.articleSubmission.findMany({
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

  return (
    <section className="admin-submissions-page">
      <div className="wrap">
        <div className="eyebrow">
          Editorial
        </div>

        <h1 className="page-title">
          Submission Review
        </h1>

        <p className="admin-page-description">
          Review contributor submissions and manage editorial status.
        </p>

        {submissions.length > 0 ? (
          <div className="submission-review-list">
            {submissions.map((submission) => (
              <Link
                key={submission.id}
                href={`/admin/submissions/${submission.id}`}
                className="submission-review-card"
              >
                <div>
                  <span
                    className={`submission-status status-${submission.status.toLowerCase()}`}
                  >
                    {submission.status}
                  </span>

                  <h2>
                    {submission.title}
                  </h2>

                  <p>
                    By{" "}
                    {submission.author.name ||
                      submission.author.email}
                  </p>

                  {submission.excerpt && (
                    <p className="submission-review-excerpt">
                      {submission.excerpt}
                    </p>
                  )}
                </div>

                <span className="submission-date">
                  {submission.updatedAt.toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>No submissions yet.</h2>

            <p>
              Contributor submissions will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}