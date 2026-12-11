"use client";

import { useMemo, useState } from "react";

import { UserRoleForm } from "@/components/UserRoleForm";

type UserRole =
  | "READER"
  | "MEMBER"
  | "CONTRIBUTOR"
  | "EDITOR"
  | "ADMIN";

type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
};

type AdminUserTableProps = {
  users: AdminUser[];
  currentUserId: string;
};

export function AdminUserTable({
  users,
  currentUserId,
}: AdminUserTableProps) {
  const [search, setSearch] = useState("");

  const [role, setRole] = useState<
    "ALL" | UserRole
  >("ALL");

  const [verification, setVerification] =
    useState<
      "ALL" | "VERIFIED" | "UNVERIFIED"
    >("ALL");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.email
          .toLowerCase()
          .includes(query) ||
        (user.name || "")
          .toLowerCase()
          .includes(query);

      const matchesRole =
        role === "ALL" ||
        user.role === role;

      const matchesVerification =
        verification === "ALL" ||
        (verification === "VERIFIED" &&
          user.emailVerified) ||
        (verification === "UNVERIFIED" &&
          !user.emailVerified);

      return (
        matchesSearch &&
        matchesRole &&
        matchesVerification
      );
    });
  }, [
    users,
    search,
    role,
    verification,
  ]);

  return (
    <>
      <div className="admin-user-filter-bar">
        <input
          type="search"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search name or email..."
          aria-label="Search users"
        />

        <select
          value={role}
          onChange={(event) =>
            setRole(
              event.target.value as
                | "ALL"
                | UserRole
            )
          }
          aria-label="Filter by role"
        >
          <option value="ALL">
            All Roles
          </option>

          <option value="READER">
            Reader
          </option>

          <option value="MEMBER">
            Member
          </option>

          <option value="CONTRIBUTOR">
            Contributor
          </option>

          <option value="EDITOR">
            Editor
          </option>

          <option value="ADMIN">
            Admin
          </option>
        </select>

        <select
          value={verification}
          onChange={(event) =>
            setVerification(
              event.target.value as
                | "ALL"
                | "VERIFIED"
                | "UNVERIFIED"
            )
          }
          aria-label="Filter by verification status"
        >
          <option value="ALL">
            All Verification
          </option>

          <option value="VERIFIED">
            Verified
          </option>

          <option value="UNVERIFIED">
            Not Verified
          </option>
        </select>

        <span className="admin-user-filter-count">
          {filteredUsers.length} result
          {filteredUsers.length === 1
            ? ""
            : "s"}
        </span>
      </div>

      <div className="admin-user-list">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <div
              className="admin-user-card"
              key={user.id}
            >
              <div className="admin-user-info">
                <strong>
                  {user.name ||
                    "Unnamed User"}
                </strong>

                <span>
                  {user.email}
                </span>

                <span>
                  Email:{" "}
                  {user.emailVerified
                    ? "Verified"
                    : "Not Verified"}
                </span>

                <span>
                  Joined:{" "}
                  {new Date(
                    user.createdAt
                  ).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </span>
              </div>

              <UserRoleForm
                userId={user.id}
                currentRole={user.role}
                isCurrentUser={
                  user.id === currentUserId
                }
              />
            </div>
          ))
        ) : (
          <div className="empty-state">
            <h2>
              No users found.
            </h2>

            <p>
              Try changing your search or
              filter settings.
            </p>
          </div>
        )}
      </div>
    </>
  );
}