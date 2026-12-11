import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SubmissionStatusForm } from "@/components/SubmissionStatusForm";
import { getCurrentUser } from "@/lib/currentUser";
import { canEdit } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

import { CreateSanityDraftButton } from "@/components/CreateSanityDraftButton";


type Props = {
  params: Promise<{
    submissionId: string;
  }>;
};

export default async function SubmissionReviewPage({
  params,
}: Props) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  if (!canEdit(currentUser.user.role)) {
    redirect("/account");
  }

  const { submissionId } = await params;

  const submission =
    await prisma.articleSubmission.findUnique({
      where: {
        id: submissionId,
      },
      include: {
        author: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

  if (!submission) {
    notFound();
  }

  return (
    <section className="submission-review-page">
      <div className="wrap narrow">
        <Link
          href="/admin/submissions"
          className="back-link"
        >
          ← Back to submissions
        </Link>

        <div className="eyebrow">
          Editorial Review
        </div>

        <h1 className="page-title">
          {submission.title}
        </h1>

        <div className="submission-review-meta">
          <span>
            Contributor:{" "}
            {submission.author.name ||
              submission.author.email}
          </span>

          <span>
            Email: {submission.author.email}
          </span>

          <span>
            Submitted:{" "}
            {submission.createdAt.toLocaleDateString(
              "en-US",
              {
                year: "numeric",
                month: "short",
                day: "numeric",
              }
            )}
          </span>
        </div>

        <SubmissionStatusForm
          submissionId={submission.id}
          currentStatus={submission.status}
        />

        <CreateSanityDraftButton
          submissionId={submission.id}
          approved={
            submission.status === "APPROVED"
          }
          existingSanityDocumentId={
            submission.sanityDocumentId
          }
        />
        {submission.excerpt && (
          <div className="submission-review-section">
            <div className="eyebrow">
              Excerpt
            </div>

            <p>{submission.excerpt}</p>
          </div>
        )}

        <div className="submission-review-section">
          <div className="eyebrow">
            Article
          </div>

          <div className="submission-body">
            {submission.body
              .split("\n")
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={index}>
                  {paragraph}
                </p>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}