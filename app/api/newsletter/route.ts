import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { rateLimits } from "@/lib/rateLimit";

const MAX_EMAIL_LENGTH = 254;

function getClientIp(request: Request) {
  const forwardedFor =
    request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor
      .split(",")[0]
      .trim();
  }

  const realIp =
    request.headers.get("x-real-ip");

  return realIp || "unknown";
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);

    const rateLimit =
      await rateLimits.newsletter.limit(
        clientIp
      );

    if (!rateLimit.success) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil(
          (rateLimit.reset - Date.now()) /
            1000
        )
      );

      return NextResponse.json(
        {
          error:
            "Too many signup attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After":
              String(retryAfterSeconds),
          },
        }
      );
    }

    const body = await request.json();

    const email =
      typeof body?.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return NextResponse.json(
        {
          error: "Email is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (email.length > MAX_EMAIL_LENGTH) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.newsletterSubscriber.upsert({
      where: {
        email,
      },
      update: {
        active: true,
      },
      create: {
        email,
        active: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "You are subscribed to The Manosphere newsletter.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "Newsletter subscription error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to subscribe right now.",
      },
      {
        status: 500,
      }
    );
  }
}