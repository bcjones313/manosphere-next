import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{
    connectionId: string;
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

    const { connectionId } = await params;

    const body = await request.json();

    const action = String(
      body?.action || ""
    ).toUpperCase();

    if (
      action !== "ACCEPT" &&
      action !== "DECLINE"
    ) {
      return NextResponse.json(
        {
          error: "Invalid action.",
        },
        {
          status: 400,
        }
      );
    }

    const connection =
      await prisma.connection.findUnique({
        where: {
          id: connectionId,
        },
      });

    if (!connection) {
      return NextResponse.json(
        {
          error:
            "Connection request not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (
      connection.addresseeId !==
      currentUser.user.id
    ) {
      return NextResponse.json(
        {
          error:
            "You cannot manage this request.",
        },
        {
          status: 403,
        }
      );
    }

    if (connection.status !== "PENDING") {
      return NextResponse.json(
        {
          error:
            "This request has already been handled.",
        },
        {
          status: 409,
        }
      );
    }

    const updated =
      await prisma.connection.update({
        where: {
          id: connection.id,
        },
        data: {
          status:
            action === "ACCEPT"
              ? "ACCEPTED"
              : "DECLINED",
        },
      });

    return NextResponse.json({
      success: true,
      connection: updated,
    });
  } catch (error) {
    console.error(
      "Connection request error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to update connection request.",
      },
      {
        status: 500,
      }
    );
  }
}