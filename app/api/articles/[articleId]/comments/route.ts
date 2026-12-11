import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { rateLimits } from "@/lib/rateLimit";

type Props = {
  params: Promise<{
    articleId: string;
  }>;
};

export async function POST(
  request: Request,
  { params }: Props
) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          error: "You must be logged in to comment.",
        },
        {
          status: 401,
        }
      );
    }

    if (!currentUser.user.emailVerified) {
      return NextResponse.json(
        {
          error:
            "Verify your email before posting comments.",
        },
        {
          status: 403,
        }
      );
    }

    const rateLimit =
      await rateLimits.comments.limit(
        currentUser.user.id
      );

    if (!rateLimit.success) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil(
          (rateLimit.reset - Date.now()) /
            1000
        )
      );

      return NextResponse.json(
        {
          error:
            "You are commenting too quickly. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After":
              String(retryAfterSeconds),
          },
        }
      );
    }

    const { articleId } = await params;
    const body = await request.json();

    const commentBody = String(
      body?.body || ""
    ).trim();

    if (!commentBody) {
      return NextResponse.json(
        {
          error: "Comment cannot be empty.",
        },
        {
          status: 400,
        }
      );
    }

    if (commentBody.length > 2000) {
      return NextResponse.json(
        {
          error:
            "Comment cannot exceed 2,000 characters.",
        },
        {
          status: 400,
        }
      );
    }

    const comment =
      await prisma.articleComment.create({
        data: {
          articleId,
          userId: currentUser.user.id,
          body: commentBody,
        },
      });

    return NextResponse.json({
      success: true,
      comment,
    });
  } catch (error) {
    console.error(
      "Create comment error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to post comment.",
      },
      {
        status: 500,
      }
    );
  }
}