"use client";

import { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";

type ProfilePhotoUploadProps = {
  currentImage?: string | null;
  name: string;
};

export function ProfilePhotoUpload({
  currentImage,
  name,
}: ProfilePhotoUploadProps) {
  const router = useRouter();

  const [preview, setPreview] = useState(currentImage || "");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function uploadPhoto(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 5 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    const formData = new FormData();
    formData.append("photo", file);

    setLoading(true);

    try {
      const response = await fetch("/api/profile/photo", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Unable to upload photo.");
        return;
      }

      setPreview(data.imageUrl);
      setMessage("Profile photo updated.");
      router.refresh();
    } catch (error) {
      console.error("Profile photo upload failed:", error);
      setMessage("Unable to upload photo.");
    } finally {
      setLoading(false);
    }
  }

  async function removePhoto() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile/photo", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.error || "Unable to remove photo.");
        return;
      }

      setPreview("");
      setMessage("Profile photo removed.");
      router.refresh();
    } catch (error) {
      console.error("Profile photo removal failed:", error);
      setMessage("Unable to remove photo.");
    } finally {
      setLoading(false);
    }
  }

  function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "M";
  }

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  const firstInitial = parts[0].charAt(0);
  const lastInitial = parts[parts.length - 1].charAt(0);

  return `${firstInitial}${lastInitial}`.toUpperCase();
}

  return (
    <div className="profile-photo-editor">
      <div className="profile-photo-preview">
        {preview ? (
          <img
            src={preview}
            alt={`${name} profile`}
          />
        ) : (
         <span>
  {getInitials(name)}
</span>
        )}
      </div>

      <div className="profile-photo-controls">
        <strong>Profile Photo</strong>

        <p>
          JPG, PNG, or WebP. Maximum size 5 MB.
        </p>

        <div className="profile-photo-actions">
          <label className="profile-upload-button">
            {loading ? "Uploading..." : "Choose Photo"}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={uploadPhoto}
              disabled={loading}
            />
          </label>

          {preview && (
            <button
              type="button"
              className="profile-remove-button"
              onClick={removePhoto}
              disabled={loading}
            >
              Remove Photo
            </button>
          )}
        </div>

        {message && (
          <div className="profile-upload-message">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}