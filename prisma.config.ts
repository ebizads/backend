import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Explicitly load .env
config({ path: ".env" });

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
