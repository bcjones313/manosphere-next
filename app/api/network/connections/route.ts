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

    const userId =
      typeof body?.userId === "string"
        ? body.userId.trim()
        : "";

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

    if (userId === currentUser.user.id) {
      return NextResponse.json(
        {
          error:
            "You cannot connect with yourself.",
        },
        {
          status: 400,
        }
      );
    }

    const targetUser =
      await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          emailVerified: true,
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

    if (!targetUser.emailVerified) {
      return NextResponse.json(
        {
          error:
            "This member is not available for Community connections.",
        },
        {
          status: 400,
        }
      );
    }

    const blocked =
      await prisma.block.findFirst({
        where: {
          OR: [
            {
              blockerId:
                currentUser.user.id,
              blockedId: userId,
            },
            {
              blockerId: userId,
              blockedId:
                currentUser.user.id,
            },
          ],
        },
      });

    if (blocked) {
      return NextResponse.json(
        {
          error:
            "This connection request is not available.",
        },
        {
          status: 403,
        }
      );
    }

    const existingConnection =
      await prisma.connection.findFirst({
        where: {
          OR: [
            {
              requesterId:
                currentUser.user.id,
              addresseeId: userId,
            },
            {
              requesterId: userId,
              addresseeId:
                currentUser.user.id,
            },
          ],
        },
      });

    if (
      existingConnection?.status ===
        "ACCEPTED" ||
      existingConnection?.status ===
        "PENDING"
    ) {
      return NextResponse.json(
        {
          error:
            "A connection already exists or is pending.",
        },
        {
          status: 409,
        }
      );
    }

    if (
      existingConnection?.status ===
      "DECLINED"
    ) {
      await prisma.connection.delete({
        where: {
          id: existingConnection.id,
        },
      });
    }

    const connection =
      await prisma.connection.create({
        data: {
          requesterId:
            currentUser.user.id,
          addresseeId: userId,
          status: "PENDING",
        },
      });

    return NextResponse.json({
      success: true,
      connection,
    });
  } catch (error) {
    console.error(
      "Create connection error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to create connection request.",
      },
      {
        status: 500,
      }
    );
  }
}