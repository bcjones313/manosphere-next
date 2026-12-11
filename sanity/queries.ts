import {groq} from 'next-sanity'

export const featuredArticlesQuery = groq`
  *[
    _type == "article" &&
    featured == true
  ]
  | order(publishedAt desc)[0...6]{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    featured,
    "author": author->name,
    "category": category->title
  }
`

export const articleBySlugQuery = groq`
  *[
    _type == "article" &&
    slug.current == $slug
  ][0]{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    featured,
    body,
    "author": author->{
      name,
      role,
      bio,
      image,
      "slug": slug.current
    },
    "category": category->{
      title,
      "slug": slug.current
    }
  }
`

export const articlesByCategoryQuery = groq`
  *[
    _type == "article" &&
    category->slug.current == $categorySlug
  ]
  | order(publishedAt desc){
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    "author": author->name,
    "category": category->title
  }
`

export const categoryBySlugQuery = groq`
  *[
    _type == "category" &&
    slug.current == $slug
  ][0]{
    _id,
    title,
    description,
    "slug": slug.current
  }
`

export const allCategoriesQuery = groq`
  *[_type == "category"]
  | order(title asc){
    _id,
    title,
    description,
    "slug": slug.current
  }
`

export const navigationCategoriesQuery = groq`
  *[_type == "category"]
  | order(title asc){
    _id,
    title,
    navLabel,
    "slug": slug.current
  }
`

export const authorBySlugQuery = groq`
  *[
    _type == "author" &&
    slug.current == $slug
  ][0]{
    _id,
    name,
    role,
    bio,
    image,
    "slug": slug.current
  }
`

export const articlesByAuthorQuery = groq`
  *[
    _type == "article" &&
    author->slug.current == $authorSlug
  ]
  | order(publishedAt desc){
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    "author": author->name,
    "category": category->title
  }
`
export const searchArticlesQuery = groq`
  *[
    _type == "article" &&
    (
      title match $searchTerm ||
      excerpt match $searchTerm ||
      author->name match $searchTerm ||
      category->title match $searchTerm
    )
  ]
  | order(publishedAt desc){
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    "author": author->name,
    "category": category->title
  }
`

export const articlesByIdsQuery = groq`
  *[
    _type == "article" &&
    _id in $articleIds
  ]{
    _id,
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    memberOnly,
    "author": author->name,
    "category": category->title
  }
`

export const sitemapContentQuery = groq`
{
  "articles": *[_type == "article" && defined(slug.current)]{
    "slug": slug.current,
    publishedAt
  },
  "categories": *[_type == "category" && defined(slug.current)]{
    "slug": slug.current
  },
  "authors": *[_type == "author" && defined(slug.current)]{
    "slug": slug.current
  }
}
`