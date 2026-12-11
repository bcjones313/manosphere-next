import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PortableText,
  type PortableTextComponents,
} from "@portabletext/react";

import { ArticleReaction } from "@/components/ArticleReaction";
import { PortableVideo } from "@/components/PortableVideo";
import { SaveArticleButton } from "@/components/SaveArticleButton";
import { getCurrentUser } from "@/lib/currentUser";
import { prisma } from "@/lib/prisma";
import { client } from "@/sanity/client";
import { urlFor } from "@/sanity/image";
import { articleBySlugQuery } from "@/sanity/queries";
import { ArticleCommentActions } from "@/components/ArticleCommentActions";
import { ArticleCommentForm } from "@/components/ArticleCommentForm";

type ArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const portableTextComponents: PortableTextComponents = {
  types: {
    video: PortableVideo,
  },
};

export default async function ArticlePage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;

  const article = await client.fetch(articleBySlugQuery, {
    slug,
  });

  if (!article) {
    notFound();
  }

  const currentUser = await getCurrentUser();

  const hasMemberAccess =
    !article.memberOnly || Boolean(currentUser);

  const savedArticle = currentUser
    ? await prisma.savedArticle.findUnique({
        where: {
          userId_articleId: {
            userId: currentUser.user.id,
            articleId: article._id,
          },
        },
      })
    : null;

  const [
    agreeCount,
    disagreeCount,
    currentReaction,
  ] = await Promise.all([
    prisma.articleReaction.count({
      where: {
        articleId: article._id,
        type: "AGREE",
      },
    }),

    prisma.articleReaction.count({
      where: {
        articleId: article._id,
        type: "DISAGREE",
      },
    }),

    currentUser
      ? prisma.articleReaction.findUnique({
          where: {
            userId_articleId: {
              userId: currentUser.user.id,
              articleId: article._id,
            },
          },
        })
      : Promise.resolve(null),
  ]);

  const comments =
    await prisma.articleComment.findMany({
      where: {
        articleId: article._id,
        status: "VISIBLE",
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            role: true,
          },
        },
      },
    });

  const publishedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const mainImageUrl = article.mainImage
    ? urlFor(article.mainImage)
        .width(1600)
        .height(900)
        .fit("crop")
        .url()
    : null;

  return (
    <article>
      <section className="article-hero">
        <div className="wrap article-wrap">
          {article.category && (
            <Link
              className="tag"
              href={`/category/${article.category.slug}`}
            >
              {article.category.title}
            </Link>
          )}

          <h1 className="article-title">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="article-deck">
              {article.excerpt}
            </p>
          )}

          {mainImageUrl && (
            <div className="article-main-image">
              <img
                src={mainImageUrl}
                alt={article.title}
              />
            </div>
          )}

          <div className="article-byline">
            {article.author?.name &&
              article.author?.slug && (
                <>
                  By{" "}
                  <Link
                    href={`/author/${article.author.slug}`}
                  >
                    {article.author.name}
                  </Link>
                  {publishedDate && " · "}
                </>
              )}

            {publishedDate}
          </div>

<div className="article-engagement-summary">
  <span>
    {agreeCount + disagreeCount}{" "}
    {agreeCount + disagreeCount === 1
      ? "reaction"
      : "reactions"}
  </span>

  <span aria-hidden="true">
    ·
  </span>

  <span>
    {comments.length}{" "}
    {comments.length === 1
      ? "comment"
      : "comments"}
  </span>
</div>

          <SaveArticleButton
            articleId={article._id}
            initialSaved={Boolean(savedArticle)}
            loggedIn={Boolean(currentUser)}
          />
        </div>
      </section>

      <section className="article-content">
        <div className="wrap article-wrap prose">
          {hasMemberAccess ? (
            <>
              {article.body ? (
                <PortableText
                  value={article.body}
                  components={portableTextComponents}
                />
              ) : (
                <p>
                  This article does not have any body content yet.
                </p>
              )}

<div className="article-engagement">
  <ArticleReaction
    articleId={article._id}
    initialAgreeCount={agreeCount}
    initialDisagreeCount={disagreeCount}
    initialReaction={
      currentReaction?.type ?? null
    }
    loggedIn={Boolean(currentUser)}
  />

  <section className="article-comments">
    <div className="comments-heading">
      <p className="eyebrow">
        Discussion
      </p>

      <h2>
        Comments ({comments.length})
      </h2>
    </div>

    <ArticleCommentForm
      articleId={article._id}
      loggedIn={Boolean(currentUser)}
    />

    <div className="comment-list">
      {comments.length === 0 ? (
        <p className="comments-empty">
          No comments yet. Start the discussion.
        </p>
      ) : (
        comments.map((comment) => {
          const ownsComment =
            currentUser?.user.id ===
            comment.userId;

          const admin =
            currentUser?.user.role ===
            "ADMIN";

          const commentDate =
            new Date(
              comment.createdAt
            ).toLocaleDateString(
              "en-US",
              {
                month: "short",
                day: "numeric",
                year: "numeric",
              }
            );

          return (
            <article
              key={comment.id}
              className="article-comment"
            >
              <div className="comment-meta">
                <strong>
                  {comment.user.name ||
                    "Member"}
                </strong>

                {comment.user.role ===
                  "ADMIN" && (
                  <span className="comment-role">
                    Admin
                  </span>
                )}

                <span>
                  {commentDate}
                </span>
              </div>

              <p className="comment-body">
                {comment.body}
              </p>

              <ArticleCommentActions
                commentId={comment.id}
                initialBody={comment.body}
                canEdit={
                  Boolean(ownsComment)
                }
                canDelete={
                  Boolean(
                    ownsComment || admin
                  )
                }
              />
            </article>
          );
        })
      )}
    </div>
  </section>
</div>
              {article.author && (
                <div className="author-box">
                  <h3>About the Author</h3>

                  <strong>
                    {article.author.name}
                  </strong>

                  {article.author.role && (
                    <p>{article.author.role}</p>
                  )}

                  {article.author.bio && (
                    <p>{article.author.bio}</p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="member-gate">
              <p className="eyebrow">
                Members Only
              </p>

              <h2>
                This article is available to members.
              </h2>

              <p>
                Sign in or create an account to continue reading.
              </p>

              <div className="member-gate-actions">
                <Link
                  href="/login"
                  className="btn"
                >
                  Sign In
                </Link>

                <Link
                  href="/signup"
                  className="btn btn-secondary"
                >
                  Create Account
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}