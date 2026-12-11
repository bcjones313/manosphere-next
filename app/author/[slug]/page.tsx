import {notFound} from "next/navigation";

import {ArticleCard} from "@/components/ArticleCard";
import {client} from "@/sanity/client";
import {urlFor} from "@/sanity/image";
import {
  authorBySlugQuery,
  articlesByAuthorQuery,
} from "@/sanity/queries";

export default async function AuthorPage({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const {slug} = await params;

  const author = await client.fetch(authorBySlugQuery, {
    slug,
  });

  if (!author) {
    notFound();
  }

  const articles = await client.fetch(articlesByAuthorQuery, {
    authorSlug: slug,
  });

  const imageUrl = author.image
    ? urlFor(author.image)
        .width(500)
        .height(500)
        .fit("crop")
        .url()
    : null;

  return (
    <>
      <section className="page-hero">
        <div className="wrap narrow">
          <div className="author-profile">
            {imageUrl && (
              <img
                className="author-photo"
                src={imageUrl}
                alt={author.name}
              />
            )}

            <div>
              <div className="eyebrow">
                Author
              </div>

              <h1 className="page-title">
                {author.name}
              </h1>

              {author.role && (
                <p className="author-role">
                  {author.role}
                </p>
              )}

              {author.bio && (
                <p>
                  {author.bio}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                Articles
              </div>

              <h2>
                Latest from {author.name}
              </h2>
            </div>
          </div>

          {articles.length > 0 ? (
            <div className="article-grid">
              {articles.map((article: any) => (
                <ArticleCard
                  key={article._id}
                  article={article}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No published articles yet.</h2>
            </div>
          )}
        </div>
      </section>
    </>
  );
}