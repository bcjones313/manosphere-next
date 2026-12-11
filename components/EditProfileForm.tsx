"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type EditProfileFormProps = {
  currentName: string;
  currentBio?: string | null;
};

export function EditProfileForm({
  currentName,
  currentBio = "",
}: EditProfileFormProps) {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const form = new FormData(event.currentTarget);

    const name = String(form.get("name") || "").trim();
    const bio = String(form.get("bio") || "").trim();


    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          bio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Unable to update profile.");
        return;
      }

      setMessage("Profile updated.");
      router.refresh();
    } catch (error) {
      console.error("Profile update failed:", error);
      setMessage("Unable to update profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="edit-profile-form"
      onSubmit={submit}
    >
      <label>
        Display Name
        <input
          type="text"
          name="name"
          defaultValue={currentName}
          required
        />
      </label>

 

      <label>
        Bio
        <textarea
          name="bio"
          defaultValue={currentBio || ""}
          maxLength={300}
          rows={5}
          placeholder="Tell readers a little about yourself..."
        />
      </label>

      <button
        type="submit"
        className="btn"
        disabled={loading}
      >
        {loading ? "Saving..." : "Save Changes"}
      </button>

      {message && (
        <div className="form-message" role="status">
          {message}
        </div>
      )}
    </form>
  );
}