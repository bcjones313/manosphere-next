import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/currentUser";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

function sanitizeCsvValue(value: string) {
  const dangerousPrefixes = ["=", "+", "-", "@"];

  if (
    dangerousPrefixes.some((prefix) =>
      value.startsWith(prefix)
    )
  ) {
    return `'${value}`;
  }

  return value;
}

function escapeCsv(value: string) {
  const sanitized =
    sanitizeCsvValue(value);

  const escaped =
    sanitized.replace(/"/g, '""');

  return `"${escaped}"`;
}

export async function GET() {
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

    if (!isAdmin(currentUser.user.role)) {
      return NextResponse.json(
        {
          error: "Administrator access required.",
        },
        {
          status: 403,
        }
      );
    }

    const users = await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    const rows = [
      [
        "Name",
        "Email",
        "Role",
        "Email Verified",
        "Signup Date",
      ],
      ...users.map((user) => [
        user.name || "",
        user.email,
        user.role,
        user.emailVerified ? "Yes" : "No",
        user.createdAt.toISOString(),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) =>
            escapeCsv(String(value))
          )
          .join(",")
      )
      .join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type":
          "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="manosphere-users.csv"',
        "Cache-Control":
          "no-store, private",
      },
    });
  } catch (error) {
    console.error(
      "Export users error:",
      error
    );

    return NextResponse.json(
      {
        error: "Unable to export users.",
      },
      {
        status: 500,
      }
    );
  }
}