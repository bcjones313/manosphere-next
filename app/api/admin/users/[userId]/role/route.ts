import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const validRoles = [
  "READER",
  "MEMBER",
  "CONTRIBUTOR",
  "EDITOR",
  "ADMIN",
] as const;

type UserRole = (typeof validRoles)[number];

type Props = {
  params: Promise<{
    userId: string;
  }>;
};

export async function PATCH(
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

    if (!isAdmin(currentUser.user.role)) {
      return NextResponse.json(
        {
          error: "Administrator access required.",
        },
        {
          status: 403,
        }
      );
    }

    const { userId } = await params;

    if (userId === currentUser.user.id) {
      return NextResponse.json(
        {
          error:
            "You cannot change your own role here.",
        },
        {
          status: 400,
        }
      );
    }

    const body = await request.json();

    const role = body?.role as UserRole;

    if (!validRoles.includes(role)) {
      return NextResponse.json(
        {
          error: "Invalid user role.",
        },
        {
          status: 400,
        }
      );
    }

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        role,
      },
    });

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error(
      "Update user role error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to update user role.",
      },
      {
        status: 500,
      }
    );
  }
}