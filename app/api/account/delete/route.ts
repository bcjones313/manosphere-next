import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

export async function DELETE(request: Request) {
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

    const body = await request.json();

    const confirmation = String(
      body?.confirmation || ""
    ).trim();

    if (confirmation !== "DELETE") {
      return NextResponse.json(
        {
          error:
            'Type "DELETE" to confirm account deletion.',
        },
        {
          status: 400,
        }
      );
    }

    await prisma.user.delete({
      where: {
        id: currentUser.user.id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Account deletion error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to delete account.",
      },
      {
        status: 500,
      }
    );
  }
}