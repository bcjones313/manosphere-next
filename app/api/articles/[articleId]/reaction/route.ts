import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { rateLimits } from "@/lib/rateLimit";

type Props = {
  params: Promise<{
    articleId: string;
  }>;
};

const validReactions = ["AGREE", "DISAGREE"] as const;

type ReactionType = (typeof validReactions)[number];

export async function POST(
  request: Request,
  { params }: Props
) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          error: "You must be logged in to react.",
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
            "Verify your email before adding a reaction.",
        },
        {
          status: 403,
        }
      );
    }

    const rateLimit =
      await rateLimits.reactions.limit(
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
            "You are reacting too quickly. Please try again later.",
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

    const type = body?.type as ReactionType;

    if (!validReactions.includes(type)) {
      return NextResponse.json(
        {
          error: "Invalid reaction.",
        },
        {
          status: 400,
        }
      );
    }

    const existingReaction =
      await prisma.articleReaction.findUnique({
        where: {
          userId_articleId: {
            userId: currentUser.user.id,
            articleId,
          },
        },
      });

    if (
      existingReaction &&
      existingReaction.type === type
    ) {
      await prisma.articleReaction.delete({
        where: {
          id: existingReaction.id,
        },
      });
    } else {
      await prisma.articleReaction.upsert({
        where: {
          userId_articleId: {
            userId: currentUser.user.id,
            articleId,
          },
        },
        update: {
          type,
        },
        create: {
          userId: currentUser.user.id,
          articleId,
          type,
        },
      });
    }

    const [
      agreeCount,
      disagreeCount,
      userReaction,
    ] = await Promise.all([
      prisma.articleReaction.count({
        where: {
          articleId,
          type: "AGREE",
        },
      }),

      prisma.articleReaction.count({
        where: {
          articleId,
          type: "DISAGREE",
        },
      }),

      prisma.articleReaction.findUnique({
        where: {
          userId_articleId: {
            userId: currentUser.user.id,
            articleId,
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      agreeCount,
      disagreeCount,
      userReaction:
        userReaction?.type ?? null,
    });
  } catch (error) {
    console.error(
      "Article reaction error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to save reaction.",
      },
      {
        status: 500,
      }
    );
  }
}