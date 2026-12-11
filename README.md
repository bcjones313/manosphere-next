# The Manosphere — Next.js Foundation

Production-oriented rebuild of the original static homepage prototype.

## Stack
- Next.js App Router + React + TypeScript
- PostgreSQL data model via Prisma
- Sanity client scaffold for editorial CMS content
- CSS design system migrated from the static prototype

## What is already built
- Responsive homepage
- Reusable header/footer/article card/newsletter components
- Dynamic category routes
- Dynamic article routes
- Research, About, and Mission pages
- Newsletter API endpoint placeholder
- Prisma schema for users, saved articles, and subscribers
- Sanity client configuration hook

## Run locally
1. Install Node.js 22.12+
2. Copy `.env.example` to `.env.local`
3. Run `npm install`
4. Run `npm run dev`
5. Open `http://localhost:3000`

The site runs without a configured database or Sanity project because demo editorial content currently lives in `lib/content.ts`.

## PostgreSQL
Set `DATABASE_URL` in `.env.local`, then run:

```bash
npm run db:generate
npm run db:push
```

## Sanity
Create a Sanity project and set:
- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `SANITY_API_VERSION`
- optionally `SANITY_API_TOKEN`

The next implementation step is to add Sanity document schemas for articles, authors, categories, research reports, and debates, then replace `lib/content.ts` with GROQ queries.

## Architecture decision
Editorial content should live in Sanity. User accounts, memberships, saved items, newsletter state, and community data should live in PostgreSQL. This keeps the content workflow independent from member/application data.
