
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

const result = config({
  path: ".env.neon.local",
});

if (result.error) {
  throw new Error(
    "Unable to load .env.neon.local"
  );
}

const directUrl = result.parsed?.DIRECT_URL;

if (!directUrl) {
  throw new Error(
    "DIRECT_URL is missing from .env.neon.local"
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: directUrl,
  },
});
