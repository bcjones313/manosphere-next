import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{
    subscriberId: string;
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

    const { subscriberId } = await params;

    const body = await request.json();

    if (typeof body?.active !== "boolean") {
      return NextResponse.json(
        {
          error: "Invalid subscriber status.",
        },
        {
          status: 400,
        }
      );
    }

    const existingSubscriber =
      await prisma.newsletterSubscriber.findUnique({
        where: {
          id: subscriberId,
        },
        select: {
          id: true,
        },
      });

    if (!existingSubscriber) {
      return NextResponse.json(
        {
          error: "Subscriber not found.",
        },
        {
          status: 404,
        }
      );
    }

    const subscriber =
      await prisma.newsletterSubscriber.update({
        where: {
          id: subscriberId,
        },
        data: {
          active: body.active,
        },
        select: {
          id: true,
          email: true,
          active: true,
        },
      });

    return NextResponse.json({
      success: true,
      subscriber,
    });
  } catch (error) {
    console.error(
      "Subscriber status update error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to update subscriber.",
      },
      {
        status: 500,
      }
    );
  }
}