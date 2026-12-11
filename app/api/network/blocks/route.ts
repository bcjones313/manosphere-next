import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { rateLimits } from "@/lib/rateLimit";

export async function POST(request: Request) {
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

    const body = await request.json();

    const targetUserId =
      typeof body?.targetUserId === "string"
        ? body.targetUserId.trim()
        : "";

    if (
      !targetUserId ||
      targetUserId === currentUser.user.id
    ) {
      return NextResponse.json(
        {
          error: "Invalid user.",
        },
        {
          status: 400,
        }
      );
    }

    const targetUser =
      await prisma.user.findUnique({
        where: {
          id: targetUserId,
        },
        select: {
          id: true,
        },
      });

    if (!targetUser) {
      return NextResponse.json(
        {
          error: "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.$transaction([
      prisma.connection.deleteMany({
        where: {
          OR: [
            {
              requesterId:
                currentUser.user.id,
              addresseeId:
                targetUserId,
            },
            {
              requesterId:
                targetUserId,
              addresseeId:
                currentUser.user.id,
            },
          ],
        },
      }),

      prisma.block.upsert({
        where: {
          blockerId_blockedId: {
            blockerId:
              currentUser.user.id,
            blockedId:
              targetUserId,
          },
        },
        update: {},
        create: {
          blockerId:
            currentUser.user.id,
          blockedId:
            targetUserId,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Block user error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to block user.",
      },
      {
        status: 500,
      }
    );
  }
}