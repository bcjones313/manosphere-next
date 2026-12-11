import Link from "next/link";
import { urlFor } from "@/sanity/image";

type ArticleCardProps = {
  article: {
    _id?: string;
    title: string;
    slug: string | { current: string };
    excerpt?: string;
    category?: string;
    author?: string;
    mainImage?: any;
  };
  large?: boolean;
};

export function ArticleCard({
  article,
  large = false,
}: ArticleCardProps) {
  const slug =
    typeof article.slug === "string"
      ? article.slug
      : article.slug?.current || "";

  const imageUrl = article.mainImage
    ? urlFor(article.mainImage)
        .width(1200)
        .height(700)
        .fit("crop")
        .url()
    : null;

  if (!slug) {
    return null;
  }

  return (
    <article className={`card article-card${large ? " large" : ""}`}>
      <Link
        href={`/article/${slug}`}
        className="card-link"
        aria-label={article.title}
      >
        <div className="card-media">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={article.title}
              loading="lazy"
            />
          ) : (
            <span>{article.category || "Article"}</span>
          )}
        </div>

        <div className="card-body">
          <div className="tag">
            {article.category || "Article"}
          </div>

          <h3>{article.title}</h3>

          {article.excerpt && (
            <p>{article.excerpt}</p>
          )}

          {article.author && (
            <div className="article-meta">
              By {article.author}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}