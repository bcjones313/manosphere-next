import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { canContribute } from "@/lib/permissions";

export async function POST() {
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
            "Verify your email before uploading video.",
        },
        {
          status: 403,
        }
      );
    }

    if (!canContribute(currentUser.user.role)) {
      return NextResponse.json(
        {
          error:
            "Contributor access required.",
        },
        {
          status: 403,
        }
      );
    }

    const accountId =
      process.env.CLOUDFLARE_ACCOUNT_ID;

    const apiToken =
      process.env.CLOUDFLARE_STREAM_TOKEN;

    if (!accountId || !apiToken) {
      console.error(
        "Cloudflare Stream environment variables are missing."
      );

      return NextResponse.json(
        {
          error:
            "Video uploads are temporarily unavailable.",
        },
        {
          status: 500,
        }
      );
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/stream/direct_upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          maxDurationSeconds: 3600,
        }),
      }
    );

    const data = await response.json();

    if (
      !response.ok ||
      !data?.success ||
      !data?.result?.uploadURL ||
      !data?.result?.uid
    ) {
      console.error(
        "Cloudflare Stream error:",
        data
      );

      return NextResponse.json(
        {
          error:
            "Cloudflare could not create an upload URL.",
        },
        {
          status: 502,
        }
      );
    }

    return NextResponse.json({
      uploadURL: data.result.uploadURL,
      uid: data.result.uid,
    });
  } catch (error) {
    console.error(
      "Cloudflare Stream request failed:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to contact Cloudflare Stream.",
      },
      {
        status: 500,
      }
    );
  }
}