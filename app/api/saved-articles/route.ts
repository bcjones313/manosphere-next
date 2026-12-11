import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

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

    const body = await request.json();

    const articleId =
      typeof body?.articleId === "string"
        ? body.articleId.trim()
        : "";

    if (!articleId) {
      return NextResponse.json(
        {
          error: "Article ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const savedArticle =
      await prisma.savedArticle.upsert({
        where: {
          userId_articleId: {
            userId: currentUser.user.id,
            articleId,
          },
        },
        update: {},
        create: {
          userId: currentUser.user.id,
          articleId,
        },
      });

    return NextResponse.json({
      success: true,
      saved: true,
      savedArticle,
    });
  } catch (error) {
    console.error(
      "Save article error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to save article.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: Request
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

    const body = await request.json();

    const articleId =
      typeof body?.articleId === "string"
        ? body.articleId.trim()
        : "";

    if (!articleId) {
      return NextResponse.json(
        {
          error: "Article ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.savedArticle.deleteMany({
      where: {
        userId: currentUser.user.id,
        articleId,
      },
    });

    return NextResponse.json({
      success: true,
      saved: false,
    });
  } catch (error) {
    console.error(
      "Remove saved article error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to remove saved article.",
      },
      {
        status: 500,
      }
    );
  }
}