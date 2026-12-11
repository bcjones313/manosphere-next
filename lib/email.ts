import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is not configured.");
}

export const resend = new Resend(apiKey);

export async function sendPasswordResetEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  const from =
    process.env.EMAIL_FROM ||
    "The Manosphere <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject: "Reset your Manosphere password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Reset your password</h2>

        <p>
          We received a request to reset the password for your
          Manosphere account.
        </p>

        <p>
          <a
            href="${url}"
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
            Reset Password
          </a>
        </p>

        <p>
          If you did not request this, you can ignore this email.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Password reset email failed:", error);
    throw new Error("Unable to send password reset email.");
  }
}

export async function sendVerificationEmail({
  email,
  url,
}: {
  email: string;
  url: string;
}) {
  const from =
    process.env.EMAIL_FROM ||
    "The Manosphere <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from,
    to: email,
    subject: "Verify your Manosphere email",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2>Verify your email</h2>

        <p>
          Thanks for creating an account with The Manosphere.
        </p>

        <p>
          Click the button below to verify your email address.
        </p>

        <p>
          <a
            href="${url}"
            style="
              display:inline-block;
              padding:12px 20px;
              background:#c7a55b;
              color:#111;
              text-decoration:none;
              border-radius:6px;
              font-weight:bold;
            "
          >
            Verify Email
          </a>
        </p>

        <p>
          If you did not create this account, you can ignore this email.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Verification email failed:", error);
    throw new Error("Unable to send verification email.");
  }
}