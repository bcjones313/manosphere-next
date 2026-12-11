import { redirect } from "next/navigation";

import { ContributorSubmissionForm } from "@/components/ContributorSubmissionForm";
import { getCurrentUser } from "@/lib/currentUser";
import { canContribute } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function ContributorPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!canContribute(currentUser.user.role)) {
    redirect("/account");
  }

  const submissions =
    await prisma.articleSubmission.findMany({
      where: {
        authorId: currentUser.user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

  return (
    <section className="contributor-dashboard">
      <div className="wrap">
        <div className="eyebrow">
          Contributor Center
        </div>

        <h1 className="page-title">
          Contributor Dashboard
        </h1>

        <p className="admin-page-description">
          Draft and submit stories for editorial review.
        </p>

        <ContributorSubmissionForm />

        <div className="contributor-submissions">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                Your Work
              </div>

              <h2>
                Submissions
              </h2>
            </div>
          </div>

          {submissions.length > 0 ? (
            <div className="submission-list">
              {submissions.map((submission) => (
                <div
                  className="submission-card"
                  key={submission.id}
                >
                  <div>
                    <span className="submission-status">
                      {submission.status}
                    </span>

                    <h3>
                      {submission.title}
                    </h3>

                    {submission.excerpt && (
                      <p>
                        {submission.excerpt}
                      </p>
                    )}
                  </div>

                  <span className="submission-date">
                    Updated{" "}
                    {submission.updatedAt.toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      }
                    )}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>
                No submissions yet.
              </h2>

              <p>
                Create your first article draft above.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}