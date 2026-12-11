import { redirect } from "next/navigation";

import { ArticleCard } from "@/components/ArticleCard";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { EditProfileForm } from "@/components/EditProfileForm";
import { ProfilePhotoUpload } from "@/components/ProfilePhotoUpload";
import { RemoveSavedButton } from "@/components/RemoveSavedButton";
import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { client } from "@/sanity/client";
import { articlesByIdsQuery } from "@/sanity/queries";

export default async function AccountPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  const { user, session } = currentUser;

  const savedRows =
    await prisma.savedArticle.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  const articleIds = savedRows.map(
    (item) => item.articleId
  );

  const savedArticles =
    articleIds.length > 0
      ? await client.fetch(
          articlesByIdsQuery,
          {
            articleIds,
          }
        )
      : [];

  const orderedArticles = articleIds
    .map((id) =>
      savedArticles.find(
        (article: any) =>
          article._id === id
      )
    )
    .filter(Boolean);

  const role = user.role || "READER";

  return (
    <>
      <section className="account-dashboard-hero">
        <div className="wrap">
          <div className="eyebrow">
            Member Dashboard
          </div>

          <h1 className="page-title">
            My Account
          </h1>

          <p className="account-welcome">
            Welcome back,{" "}
            {user.name ||
              session.user.name ||
              "Member"}
            .
          </p>
        </div>
      </section>

      <section className="account-dashboard">
        <div className="wrap">
          <div className="account-dashboard-grid">
            {/* Profile */}
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <div className="eyebrow">
                    Profile
                  </div>

                  <h2>
                    Your Information
                  </h2>
                </div>
              </div>

              <ProfilePhotoUpload
                currentImage={user.image}
                name={
                  user.name ||
                  session.user.name ||
                  "Member"
                }
              />

              <div className="account-profile-list">
                <div className="account-profile-row">
                  <span>Name</span>

                  <strong>
                    {user.name ||
                      session.user.name ||
                      "Not provided"}
                  </strong>
                </div>

                <div className="account-profile-row">
                  <span>Email</span>

                  <strong>
                    {user.email}
                  </strong>
                </div>

                <div className="account-profile-row">
                  <span>
                    Email Verification
                  </span>

                  <strong className="account-status">
                    {user.emailVerified
                      ? "Verified"
                      : "Verification Required"}
                  </strong>
                </div>
              </div>

              {user.bio && (
                <p className="member-bio">
                  {user.bio}
                </p>
              )}

              <EditProfileForm
                currentName={
                  user.name || ""
                }
                currentBio={
                  user.bio || ""
                }
              />
            </div>

            {/* Membership */}
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <div className="eyebrow">
                    Membership
                  </div>

                  <h2>
                    Your Access
                  </h2>
                </div>
              </div>

              <div className="membership-card">
                <div>
                  <span className="membership-label">
                    Current Level
                  </span>

                  <strong className="membership-level">
                    {role}
                  </strong>
                </div>

                <p>
                  Your membership level determines
                  which community and premium
                  features are available to your
                  account.
                </p>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="account-panel security-panel">
            <div className="account-panel-heading">
              <div>
                <div className="eyebrow">
                  Security
                </div>

                <h2>
                  Change Password
                </h2>
              </div>
            </div>

            <p className="security-description">
              Update your password to keep your
              account secure.
            </p>

            <ChangePasswordForm />
          </div>

          {/* Saved Articles */}
          <div className="saved-dashboard-section">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  Reading List
                </div>

                <h2>
                  Saved Articles
                </h2>
              </div>

              <p>
                Stories you&apos;ve saved to revisit
                later.
              </p>
            </div>

            {orderedArticles.length > 0 ? (
              <div className="article-grid">
                {orderedArticles.map(
                  (article: any) => (
                    <div
                      className="saved-article-item"
                      key={article._id}
                    >
                      <ArticleCard
                        article={article}
                      />

                      <RemoveSavedButton
                        articleId={
                          article._id
                        }
                      />
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="empty-state">
                <h2>
                  Your reading list is empty.
                </h2>

                <p>
                  Save articles while you read and
                  they&apos;ll appear here.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}