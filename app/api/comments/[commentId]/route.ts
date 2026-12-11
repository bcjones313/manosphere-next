import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{
    commentId: string;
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

    const { commentId } = await params;

    const comment =
      await prisma.articleComment.findUnique({
        where: {
          id: commentId,
        },
      });

    if (!comment) {
      return NextResponse.json(
        {
          error: "Comment not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (comment.status !== "VISIBLE") {
      return NextResponse.json(
        {
          error:
            "This comment can no longer be edited.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      comment.userId !== currentUser.user.id
    ) {
      return NextResponse.json(
        {
          error:
            "You can only edit your own comments.",
        },
        {
          status: 403,
        }
      );
    }

    const body = await request.json();

    const commentBody = String(
      body?.body || ""
    ).trim();

    if (!commentBody) {
      return NextResponse.json(
        {
          error: "Comment cannot be empty.",
        },
        {
          status: 400,
        }
      );
    }

    if (commentBody.length > 2000) {
      return NextResponse.json(
        {
          error:
            "Comment cannot exceed 2,000 characters.",
        },
        {
          status: 400,
        }
      );
    }

    const updated =
      await prisma.articleComment.update({
        where: {
          id: commentId,
        },
        data: {
          body: commentBody,
        },
      });

    return NextResponse.json({
      success: true,
      comment: updated,
    });
  } catch (error) {
    console.error(
      "Edit comment error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to edit comment.",
      },
      {
        status: 500,
      }
    );
  }
}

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

    const { commentId } = await params;

    const comment =
      await prisma.articleComment.findUnique({
        where: {
          id: commentId,
        },
      });

    if (!comment) {
      return NextResponse.json(
        {
          error: "Comment not found.",
        },
        {
          status: 404,
        }
      );
    }

    const ownsComment =
      comment.userId === currentUser.user.id;

    const isAdmin =
      currentUser.user.role === "ADMIN";

    if (!ownsComment && !isAdmin) {
      return NextResponse.json(
        {
          error:
            "You cannot remove this comment.",
        },
        {
          status: 403,
        }
      );
    }

    await prisma.articleComment.update({
      where: {
        id: commentId,
      },
      data: {
        status: "REMOVED",
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Delete comment error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to remove comment.",
      },
      {
        status: 500,
      }
    );
  }
}