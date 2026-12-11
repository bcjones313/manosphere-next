import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";

import { client } from "@/sanity/client";
import {
  articlesByCategoryQuery,
  categoryBySlugQuery,
} from "@/sanity/queries";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await client.fetch(categoryBySlugQuery, {
    slug,
  });

  if (!category) {
    notFound();
  }

  const matching = await client.fetch(articlesByCategoryQuery, {
    categorySlug: slug,
  });

  return (
    <>
      <section className="page-hero">
        <div className="wrap narrow">
          <div className="eyebrow">Category</div>

          <h1 className="page-title">
            {category.title}
          </h1>

          {category.description && (
            <p>{category.description}</p>
          )}
        </div>
      </section>

      <section>
        <div className="wrap">
          {matching.length > 0 ? (
            <div className="article-grid">
              {matching.map((article: any) => (
                <ArticleCard
                  key={article._id}
                  article={article}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No articles published yet.</h2>

              <p>
                Articles published in this Sanity category will
                automatically appear here.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}