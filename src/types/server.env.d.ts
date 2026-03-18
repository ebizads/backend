declare module "../env/server.mjs" {
  import type { z } from "zod";

  export const env: {
    DATABASE_URL: string;
    NEXTAUTH_URL: string;
    BCRYPT_SALT_ROUNDS: number;
    NEXT_PUBLIC_CLIENT_EMAIL: string;
    NEXT_PUBLIC_CLIENT_USER_ID: string;
    API_SECRET: string;
    API_KEY: string;
    // add any other environment variables you have here
  };
  export type Env = typeof env;
}
