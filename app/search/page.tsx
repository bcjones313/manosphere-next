import {ArticleCard} from "@/components/ArticleCard";
import {client} from "@/sanity/client";
import {searchArticlesQuery} from "@/sanity/queries";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{q?: string}>;
}) {
  const {q = ""} = await searchParams;

  const trimmedQuery = q.trim();

  const articles = trimmedQuery
    ? await client.fetch(searchArticlesQuery, {
        searchTerm: `*${trimmedQuery}*`,
      })
    : [];

  return (
    <>
      <section className="page-hero">
        <div className="wrap narrow">
          <div className="eyebrow">Search</div>

          <h1 className="page-title">
            Search The Manosphere
          </h1>

          <form
            className="site-search"
            action="/search"
            method="get"
          >
            <input
              type="search"
              name="q"
              defaultValue={trimmedQuery}
              placeholder="Search articles, authors, or topics..."
              aria-label="Search The Manosphere"
            />

            <button className="btn" type="submit">
              Search
            </button>
          </form>
        </div>
      </section>

      <section>
        <div className="wrap">
          {trimmedQuery ? (
            <>
              <div className="section-head">
                <div>
                  <div className="eyebrow">
                    Results
                  </div>

                  <h2>
                    {articles.length} result
                    {articles.length === 1 ? "" : "s"} for “
                    {trimmedQuery}”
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
                  <h2>No articles found.</h2>

                  <p>
                    Try a different keyword, author,
                    category, or topic.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h2>What are you looking for?</h2>

              <p>
                Search articles, authors, categories,
                relationships, fatherhood, money,
                fitness, politics, sports, and more.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}