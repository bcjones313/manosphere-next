import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { canEdit } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { submissionBodyToPortableText } from "@/lib/submissionToSanity";
import { sanityWriteClient } from "@/sanity/writeClient";

type Props = {
  params: Promise<{
    submissionId: string;
  }>;
};

function makeSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(
  request: Request,
  { params }: Props
) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          error: "You must be logged in.",
        },
        {
          status: 401,
        }
      );
    }

    if (!canEdit(currentUser.user.role)) {
      return NextResponse.json(
        {
          error: "Editor access required.",
        },
        {
          status: 403,
        }
      );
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
      return NextResponse.json(
        {
          error: "Submission not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (submission.status !== "APPROVED") {
      return NextResponse.json(
        {
          error:
            "Only approved submissions can be sent to Sanity.",
        },
        {
          status: 400,
        }
      );
    }

    if (submission.sanityDocumentId) {
      return NextResponse.json(
        {
          error:
            "This submission already has a Sanity draft.",
          sanityDocumentId:
            submission.sanityDocumentId,
        },
        {
          status: 409,
        }
      );
    }

    const document = await sanityWriteClient.create({
      _type: "article",
      title: submission.title,
      slug: {
        _type: "slug",
        current: makeSlug(submission.title),
      },
      excerpt: submission.excerpt || "",
      body: submissionBodyToPortableText(
        submission.body
      ),
      publishedAt: new Date().toISOString(),
    });

    await prisma.articleSubmission.update({
      where: {
        id: submission.id,
      },
      data: {
        sanityDocumentId: document._id,
      },
    });

    return NextResponse.json({
      success: true,
      sanityDocumentId: document._id,
    });
    return NextResponse.json({
      success: true,
      sanityDocumentId: document._id,
    });
  } catch (error) {
    console.error(
      "Create Sanity draft error:",
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : "Unknown error";

    return NextResponse.json(
      {
        error: `Unable to create Sanity draft: ${message}`,
      },
      {
        status: 500,
      }
    );
  }
}