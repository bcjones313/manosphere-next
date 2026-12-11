import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { canContribute } from "@/lib/permissions";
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

    if (!canContribute(currentUser.user.role)) {
      return NextResponse.json(
        {
          error: "Contributor access required.",
        },
        {
          status: 403,
        }
      );
    }

    const body = await request.json();

    const title = String(
      body?.title || ""
    ).trim();

    const excerpt = String(
      body?.excerpt || ""
    ).trim();

    const articleBody = String(
      body?.body || ""
    ).trim();

    if (!title || !articleBody) {
      return NextResponse.json(
        {
          error:
            "Title and article body are required.",
        },
        {
          status: 400,
        }
      );
    }

    const submission =
      await prisma.articleSubmission.create({
        data: {
          title,
          excerpt: excerpt || null,
          body: articleBody,
          status: "SUBMITTED",
          authorId: currentUser.user.id,
        },
      });

    return NextResponse.json(
      {
        success: true,
        submission,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Contributor submission error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to submit article.",
      },
      {
        status: 500,
      }
    );
  }
}