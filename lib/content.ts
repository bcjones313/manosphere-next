export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categorySlug: string;
  featured?: boolean;
  readTime: string;
};

export type Category = {
  slug: string;
  name: string;
  description: string;
};

export const categories: Category[] = [
  { slug: "men-society", name: "Men & Society", description: "Education, identity, social expectations, loneliness, opportunity, justice, and the changing role of men." },
  { slug: "dating-relationships", name: "Dating & Relationships", description: "Attraction, marriage, sex, communication, standards, commitment, divorce, and modern dating culture." },
  { slug: "fatherhood-family", name: "Fatherhood & Family", description: "Parenting, custody, mentorship, household leadership, boys, and family stability." },
  { slug: "money-career", name: "Money & Career", description: "Work, entrepreneurship, investing, professional development, skills, and long-term financial stability." },
  { slug: "health-fitness", name: "Health & Fitness", description: "Strength, nutrition, sleep, mental resilience, appearance, discipline, and performance." },
  { slug: "sports", name: "Sports", description: "Competition, teams, athlete stories, combat sports, analysis, business, leadership, and culture." },
  { slug: "politics-policy", name: "Politics & Policy", description: "Family law, education, military service, employment, criminal justice, taxes, healthcare, and policy affecting men." },
  { slug: "culture-entertainment", name: "Culture & Entertainment", description: "Film, music, gaming, creators, celebrity culture, books, and the ideas shaping masculinity." },
  { slug: "research-data", name: "Research & Data", description: "Studies, public data, surveys, charts, original reports, and fact-checking of popular claims." },
];

export const articles: Article[] = [
  {
    slug: "why-are-young-men-falling-behind",
    title: "Why Are Young Men Falling Behind?",
    excerpt: "A data-driven look at education, work, relationships, and social expectations affecting the next generation of men.",
    category: "Men & Society",
    categorySlug: "men-society",
    featured: true,
    readTime: "8 min read",
  },
  {
    slug: "economics-of-modern-dating",
    title: "The Economics of Modern Dating",
    excerpt: "How income, expectations, apps, and demographics shape attraction and commitment.",
    category: "Dating & Relationships",
    categorySlug: "dating-relationships",
    featured: true,
    readTime: "6 min read",
  },
  {
    slug: "what-present-fathers-change",
    title: "What Present Fathers Change",
    excerpt: "Looking past slogans to the measurable role fathers play in family stability and child outcomes.",
    category: "Fatherhood & Family",
    categorySlug: "fatherhood-family",
    featured: true,
    readTime: "7 min read",
  },
];

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
