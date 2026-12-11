"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  submissionId: string;
  approved: boolean;
  existingSanityDocumentId?: string | null;
};

export function CreateSanityDraftButton({
  submissionId,
  approved,
  existingSanityDocumentId,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function createDraft() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/submissions/${submissionId}/sanity`,
        {
          method: "POST",
        }
      );

      const responseText =
        await response.text();

      let data: {
        success?: boolean;
        error?: string;
        sanityDocumentId?: string;
      } = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          console.log(
            "Sanity draft API returned non-JSON:",
            {
              status: response.status,
              responseText,
            }
          );

          setMessage(
            `Unable to create draft. Server returned ${response.status}.`
          );

          return;
        }
      }

      if (!response.ok) {
        setMessage(
          data.error ||
            "Unable to create Sanity draft."
        );

        return;
      }

      setMessage(
        "Sanity draft created successfully."
      );

      router.refresh();
    } catch (error) {
      console.error(
        "Create Sanity draft failed:",
        error
      );

      setMessage(
        "Unable to create Sanity draft."
      );
    } finally {
      setLoading(false);
    }
  }

if (existingSanityDocumentId) {
const studioUrl =
  `/studio/intent/edit/id=${existingSanityDocumentId};type=article/`;

  return (
    <div className="sanity-draft-status">
      <div>
        Sanity draft created
      </div>

<a
  href={studioUrl}
  className="btn"
  target="_blank"
  rel="noopener noreferrer"
>
  Open in Sanity Studio
</a>
    </div>
  );
}

  return (
    <div className="sanity-draft-actions">
      <button
        type="button"
        className="btn"
        disabled={!approved || loading}
        onClick={createDraft}
      >
        {loading
          ? "Creating Draft..."
          : "Create Sanity Draft"}
      </button>

      {!approved && (
        <p>
          Approve this submission before
          sending it to Sanity.
        </p>
      )}

      {message && (
        <div className="form-message">
          {message}
        </div>
      )}
    </div>
  );
}