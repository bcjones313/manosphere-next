import type { MetadataRoute } from "next";

import { client } from "@/sanity/client";
import { sitemapContentQuery } from "@/sanity/queries";

type SitemapContent = {
  articles: {
    slug: string;
    publishedAt?: string;
  }[];
  categories: {
    slug: string;
  }[];
  authors: {
    slug: string;
  }[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://themanospherehq.com";

  const content =
    await client.fetch<SitemapContent>(
      sitemapContentQuery
    );

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/mission`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/research`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const articlePages: MetadataRoute.Sitemap =
    content.articles.map((article) => ({
      url: `${baseUrl}/article/${article.slug}`,
      lastModified: article.publishedAt
        ? new Date(article.publishedAt)
        : undefined,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  const categoryPages: MetadataRoute.Sitemap =
    content.categories.map((category) => ({
      url: `${baseUrl}/category/${category.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const authorPages: MetadataRoute.Sitemap =
    content.authors.map((author) => ({
      url: `${baseUrl}/author/${author.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  return [
    ...staticPages,
    ...articlePages,
    ...categoryPages,
    ...authorPages,
  ];
}