import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { canEdit } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const validStatuses = [
  "SUBMITTED",
  "IN_REVIEW",
  "APPROVED",
  "REJECTED",
] as const;

type SubmissionStatus =
  (typeof validStatuses)[number];

type Props = {
  params: Promise<{
    submissionId: string;
  }>;
};

export async function PATCH(
  request: Request,
  { params }: Props
) {
  try {
    const currentUser =
      await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          error:
            "You must be logged in.",
        },
        {
          status: 401,
        }
      );
    }

    if (!canEdit(currentUser.user.role)) {
      return NextResponse.json(
        {
          error:
            "Editor access required.",
        },
        {
          status: 403,
        }
      );
    }

    const { submissionId } =
      await params;

    const body = await request.json();

    const status =
      body?.status as SubmissionStatus;

    if (
      !validStatuses.includes(status)
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid submission status.",
        },
        {
          status: 400,
        }
      );
    }

    const existing =
      await prisma.articleSubmission.findUnique({
        where: {
          id: submissionId,
        },
        select: {
          id: true,
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          error:
            "Submission not found.",
        },
        {
          status: 404,
        }
      );
    }

    const submission =
      await prisma.articleSubmission.update({
        where: {
          id: submissionId,
        },
        data: {
          status,
        },
      });

    return NextResponse.json({
      success: true,
      submission,
    });
  } catch (error) {
    console.error(
      "Submission status update error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to update submission.",
      },
      {
        status: 500,
      }
    );
  }
}