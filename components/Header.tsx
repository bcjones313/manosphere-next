import Link from "next/link";
import { headers } from "next/headers";

import { AccountNav } from "@/components/AccountNav";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { client } from "@/sanity/client";
import { navigationCategoriesQuery } from "@/sanity/queries";

export async function Header() {
  const [categories, session] = await Promise.all([
    client.fetch(navigationCategoriesQuery),
    auth.api.getSession({
      headers: await headers(),
    }),
  ]);

  const user = session
    ? await prisma.user.findUnique({
        where: {
          id: session.user.id,
        },
        select: {
          role: true,
        },
      })
    : null;

  const loggedIn = Boolean(session);
  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="topbar">
      <div className="wrap nav">
        <Link href="/" className="brand">
          THE <span>MANOSPHERE</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="navlinks desktop-nav"
          aria-label="Main navigation"
        >
          {categories.map((category: any) => (
            <Link
              key={category._id}
              href={`/category/${category.slug}`}
            >
              {category.navLabel || category.title}
            </Link>
          ))}

          <Link href="/search">
            Search
          </Link>

          {loggedIn && (
            <Link href="/network">
              Community
            </Link>
          )}

          {isAdmin && (
            <>
              <Link href="/admin">
                Admin
              </Link>

              <Link href="/admin/users">
                Manage Users
              </Link>

              <Link href="/admin/submissions">
                Submissions
              </Link>
            </>
          )}
        </nav>

        {/* Desktop Account Actions */}
        <div className="header-actions desktop-newsletter">
          <AccountNav loggedIn={loggedIn} />

          <Link
            className="btn"
            href="/#newsletter"
          >
            Join Newsletter
          </Link>
        </div>

        {/* Mobile Navigation */}
        <details className="mobile-menu">
          <summary>
            Menu
          </summary>

          <div className="mobile-menu-panel">
            <nav aria-label="Mobile navigation">
              {categories.map((category: any) => (
                <Link
                  key={category._id}
                  href={`/category/${category.slug}`}
                >
                  {category.navLabel || category.title}
                </Link>
              ))}

              <Link href="/search">
                Search
              </Link>

              {loggedIn && (
                <Link href="/network">
                  Community
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link href="/admin">
                    Admin
                  </Link>

                  <Link href="/admin/users">
                    Manage Users
                  </Link>

                  <Link href="/admin/submissions">
                    Submissions
                  </Link>
                </>
              )}

              <AccountNav loggedIn={loggedIn} />

              <Link
                className="mobile-newsletter"
                href="/#newsletter"
              >
                Join Newsletter
              </Link>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}