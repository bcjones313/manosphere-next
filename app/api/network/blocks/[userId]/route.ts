import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { rateLimits } from "@/lib/rateLimit";

type Props = {
  params: Promise<{
    userId: string;
  }>;
};

export async function DELETE(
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

    if (!currentUser.user.emailVerified) {
      return NextResponse.json(
        {
          error:
            "Verify your email before using Community features.",
        },
        {
          status: 403,
        }
      );
    }

    const rateLimit =
      await rateLimits.community.limit(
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
            "You are performing Community actions too quickly. Please try again later.",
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

    const { userId } = await params;

    if (!userId) {
      return NextResponse.json(
        {
          error: "User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.block.deleteMany({
      where: {
        blockerId: currentUser.user.id,
        blockedId: userId,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Unblock user error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to unblock user.",
      },
      {
        status: 500,
      }
    );
  }
}