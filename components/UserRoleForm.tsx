"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type UserRole =
  | "READER"
  | "MEMBER"
  | "CONTRIBUTOR"
  | "EDITOR"
  | "ADMIN";

type UserRoleFormProps = {
  userId: string;
  currentRole: UserRole;
  isCurrentUser: boolean;
};

export function UserRoleForm({
  userId,
  currentRole,
  isCurrentUser,
}: UserRoleFormProps) {
  const router = useRouter();

  const [role, setRole] =
    useState<UserRole>(currentRole);

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.error ||
            "Unable to update user role."
        );
        return;
      }

      setMessage("Role updated.");
      router.refresh();
    } catch (error) {
      console.error(
        "Role update failed:",
        error
      );

      setMessage(
        "Unable to update user role."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="user-role-form"
      onSubmit={submit}
    >
      <label>
        Role

        <select
          value={role}
          onChange={(event) =>
            setRole(
              event.target.value as UserRole
            )
          }
          disabled={loading}
        >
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
      </label>

      <button
        type="submit"
        className="btn"
        disabled={
          loading ||
          role === currentRole ||
          isCurrentUser
        }
      >
        {loading
          ? "Updating..."
          : "Update Role"}
      </button>

      {isCurrentUser && (
        <span className="admin-role-note">
          You cannot change your own role here.
        </span>
      )}

      {message && (
        <span className="form-message">
          {message}
        </span>
      )}
    </form>
  );
}