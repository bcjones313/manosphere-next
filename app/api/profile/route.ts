import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json(
      { error: "You must be logged in." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const name = String(body?.name || "").trim();
    const bio = String(body?.bio || "").trim();
    const image = String(body?.image || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Display name is required." },
        { status: 400 }
      );
    }

    if (bio.length > 300) {
      return NextResponse.json(
        { error: "Bio must be 300 characters or less." },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        name,
        bio: bio || null,
        image: image || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated.",
      user: {
        name: user.name,
        bio: user.bio,
        image: user.image,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}