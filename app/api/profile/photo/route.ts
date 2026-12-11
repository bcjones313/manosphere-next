import { headers } from "next/headers";
import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sanityWriteClient } from "@/sanity/writeClient";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function POST(request: Request) {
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
    const formData = await request.formData();
    const file = formData.get("photo");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please choose an image." },
        { status: 400 }
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error: "Please upload a JPG, PNG, or WebP image.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: "Profile photo must be 5 MB or smaller.",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    const asset = await sanityWriteClient.assets.upload(
      "image",
      buffer,
      {
        filename: file.name,
      }
    );

    await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        image: asset.url,
      },
    });

    return NextResponse.json({
      success: true,
      imageUrl: asset.url,
    });
  } catch (error) {
    console.error(
      "Profile photo upload error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to upload profile photo.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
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
    await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        image: null,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Profile photo removal error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to remove profile photo.",
      },
      { status: 500 }
    );
  }
}