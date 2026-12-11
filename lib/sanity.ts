import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const sanityClient = projectId
  ? createClient({ projectId, dataset, apiVersion: process.env.SANITY_API_VERSION || "2026-09-15", useCdn: true })
  : null;

export const sanityEnabled = Boolean(projectId);
