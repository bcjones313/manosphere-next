import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{
    connectionId: string;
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

    const { connectionId } = await params;

    const connection =
      await prisma.connection.findUnique({
        where: {
          id: connectionId,
        },
      });

    if (!connection) {
      return NextResponse.json(
        {
          error: "Connection not found.",
        },
        {
          status: 404,
        }
      );
    }

    const belongsToUser =
      connection.requesterId ===
        currentUser.user.id ||
      connection.addresseeId ===
        currentUser.user.id;

    if (!belongsToUser) {
      return NextResponse.json(
        {
          error:
            "You cannot remove this connection.",
        },
        {
          status: 403,
        }
      );
    }

    await prisma.connection.delete({
      where: {
        id: connection.id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Remove connection error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to remove connection.",
      },
      {
        status: 500,
      }
    );
  }
}