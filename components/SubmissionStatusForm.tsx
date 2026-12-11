"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SubmissionStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "IN_REVIEW"
  | "APPROVED"
  | "REJECTED";

type Props = {
  submissionId: string;
  currentStatus: SubmissionStatus;
};

export function SubmissionStatusForm({
  submissionId,
  currentStatus,
}: Props) {
  const router = useRouter();

  const [status, setStatus] =
    useState<SubmissionStatus>(
      currentStatus
    );

  const [loading, setLoading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  async function updateStatus(
    newStatus: SubmissionStatus
  ) {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/submissions/${submissionId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

const responseText = await response.text();

let data: {
  success?: boolean;
  error?: string;
} = {};

if (responseText) {
  try {
    data = JSON.parse(responseText);
  } catch {
    console.log(
      "Submission status API returned non-JSON:",
      {
        status: response.status,
        contentType:
          response.headers.get(
            "content-type"
          ),
        responseText,
      }
    );

    setMessage(
      `Unable to update submission. Server returned ${response.status}.`
    );

    return;
  }
}

if (!response.ok) {
  setMessage(
    data.error ||
      "Unable to update submission."
  );

  return;
}

      setStatus(newStatus);

      setMessage(
        `Submission marked ${newStatus.replace(
          "_",
          " "
        )}.`
      );

      router.refresh();
    } catch (error) {
      console.error(
        "Submission status update failed:",
        error
      );

      setMessage(
        "Unable to update submission."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="submission-actions">
      <div>
        <strong>Current Status</strong>

        <div className="submission-current-status">
          {status}
        </div>
      </div>

      <div className="submission-action-buttons">
        <button
          className="btn"
          type="button"
          disabled={
            loading ||
            status === "IN_REVIEW"
          }
          onClick={() =>
            updateStatus("IN_REVIEW")
          }
        >
          In Review
        </button>

        <button
          className="btn"
          type="button"
          disabled={
            loading ||
            status === "APPROVED"
          }
          onClick={() =>
            updateStatus("APPROVED")
          }
        >
          Approve
        </button>

        <button
          className="btn btn-secondary"
          type="button"
          disabled={
            loading ||
            status === "REJECTED"
          }
          onClick={() =>
            updateStatus("REJECTED")
          }
        >
          Reject
        </button>
      </div>

      {message && (
        <div className="form-message">
          {message}
        </div>
      )}
    </div>
  );
}