
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is not configured.");
}

export const resend = new Resend(apiKey);

function getSender() {
  const sender =
    process.env.EMAIL_FROM?.trim();

  if (process.env.NODE_ENV === "production") {
    if (
      !sender ||
      sender.toLowerCase().includes("@resend.dev")
    ) {
      throw new Error(
        "A verified production EMAIL_FROM address is required."
      );
    }
  }

  return (
    sender ||
    "The Manosphere <onboarding@resend.dev>"
  );
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendAccountEmail({
  email,
  url,
  subject,
  heading,
  message,
  buttonText,
  errorLabel,
}: {
  email: string;
  url: string;
  subject: string;
  heading: string;
  message: string;
  buttonText: string;
  errorLabel: string;
}) {
  const safeUrl = escapeHtml(url);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
      <h2 style="color: #111;">
        ${escapeHtml(heading)}
      </h2>

      <p style="line-height: 1.6;">
        ${escapeHtml(message)}
      </p>

      <p style="margin: 28px 0;">
        <a
          href="${safeUrl}"
          style="
            display: inline-block;
            padding: 12px 20px;
            background: #c7a55b;
            color: #111;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          "
        >
          ${escapeHtml(buttonText)}
        </a>
      </p>

      <p style="font-size: 13px; color: #555;">
        If you did not request this action,
        you can ignore this email.
      </p>

      <p style="font-size: 12px; color: #777;">
        The Manosphere
      </p>
    </div>
  `;

  const text = [
    heading,
    "",
    message,
    "",
    `${buttonText}: ${url}`,
    "",
    "If you did not request this action, you can ignore this email.",
    "",
    "The Manosphere",
  ].join("\n");

  const { error } = await resend.emails.send({
    from: getSender(),
    to: email,
    subject,
    html,
    text,
  });

  if (error) {
    console.error(errorLabel, error);
    throw new Error(
      "Unable to send account email."
    );
  }
}

export async function sendPasswordResetEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  await sendAccountEmail({
    email,
    url,
    subject: "Reset your Manosphere password",
    heading: "Reset your password",
    message:
      "We received a request to reset the password for your Manosphere account.",
    buttonText: "Reset Password",
    errorLabel: "Password reset email failed:",
  });
}

export async function sendVerificationEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  await sendAccountEmail({
    email,
    url,
    subject: "Verify your Manosphere email",
    heading: "Verify your email",
    message:
      "Thanks for creating an account with The Manosphere. Verify your email address to get started.",
    buttonText: "Verify Email",
    errorLabel: "Verification email failed:",
  });
}
