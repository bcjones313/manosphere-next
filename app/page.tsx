import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { Newsletter } from "@/components/Newsletter";


import { client } from "@/sanity/client";
import {
  featuredArticlesQuery,
  allCategoriesQuery,
} from "@/sanity/queries";

export default async function HomePage() {
  const featuredArticles = await client.fetch(featuredArticlesQuery);
  const categories = await client.fetch(allCategoriesQuery);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">A Men&apos;s Media & Research Platform</div>

            <h1>The Manosphere.</h1>

            <p>
              Men. Purpose. Culture. Reality. A platform focused on men&apos;s
              development, relationships, fatherhood, health, money, sports,
              culture, policy, and the issues shaping men&apos;s lives.
            </p>

            <div className="hero-actions">
              <a className="btn primary" href="#featured">
                Explore Stories
              </a>

              <Link className="btn" href="/research">
                View Research
              </Link>
            </div>
          </div>

          <div className="hero-note">
            <strong>
              The internet gave the Manosphere a reputation. We&apos;re giving
              it a definition.
            </strong>

            <br />
            <br />

            Build men. Strengthen families. Examine reality. Debate ideas.
            Demand accountability.
          </div>
        </div>
      </section>

      <section id="featured">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">Featured</div>

              <h2>Stories shaping the conversation</h2>
            </div>

            <p>
              Editorial analysis, research, commentary, and debate centered on
              the male experience.
            </p>
          </div>

          <div className="feature-grid">
            {featuredArticles.length > 0 ? (
              featuredArticles.map((article: any, index: number) => (
                <ArticleCard
                  key={article._id}
                  article={article}
                  large={index === 0}
                />
              ))
            ) : (
              <p>No featured articles have been published yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="research-band">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">Research & Data</div>

              <h2>Claims meet evidence</h2>
            </div>

            <p>
              Every major claim should be traceable to credible data, published
              research, or clearly labeled opinion.
            </p>
          </div>

          <div className="stat-grid">
            <div className="stat">
              <strong>01</strong>
              <span>Original reports and research explainers</span>
            </div>

            <div className="stat">
              <strong>02</strong>
              <span>Claim-vs-evidence breakdowns</span>
            </div>

            <div className="stat">
              <strong>03</strong>
              <span>Interactive male statistics dashboards</span>
            </div>

            <div className="stat">
              <strong>04</strong>
              <span>Source-linked policy analysis</span>
            </div>
          </div>

          <div className="section-cta">
            <Link className="text-link" href="/research">
              Explore the research →
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="eyebrow">Categories</div>

              <h2>Built around men&apos;s lives</h2>
            </div>
          </div>

          <div className="category-grid">
          {categories.map((category: any) => (
  <Link
    className="category"
    key={category._id}
    href={`/category/${category.slug}`}
  >
    <h3>{category.title}</h3>

    {category.description && (
      <p>{category.description}</p>
    )}

    <span>Explore →</span>
  </Link>
))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap split">
          <Link className="card editorial-callout" href="/category/sports">
            <div className="card-body">
              <div className="tag">Sports</div>

              <h3>More than scores</h3>

              <p>
                Competition, leadership, discipline, business, culture, and the
                stories men already care about.
              </p>
            </div>
          </Link>

          <Link
            className="card editorial-callout"
            href="/category/politics-policy"
          >
            <div className="card-body">
              <div className="tag">Politics & Policy</div>

              <h3>Policy through a male lens</h3>

              <p>
                Not generic partisan news. The focus stays on policies and
                institutions that materially affect men, boys, fathers,
                families, and communities.
              </p>
            </div>
          </Link>
        </div>
      </section>

      <section>
        <div className="wrap debate">
          <div className="eyebrow">Featured Debate</div>

          <h2>Does modern dating reward unrealistic expectations?</h2>

          <div className="debate-columns">
            <div className="debate-side">
              <div className="tag">Argument For</div>

              <h3>Choice has expanded faster than relationship skills.</h3>

              <p>
                Apps, attention, and larger perceived dating pools may push
                expectations upward and reduce incentives to commit.
              </p>
            </div>

            <div className="debate-side">
              <div className="tag">Argument Against</div>

              <h3>
                People are adapting to new economic and social realities.
              </h3>

              <p>
                Delayed marriage and selective dating may reflect education,
                costs, independence, and changing life priorities rather than
                entitlement.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}