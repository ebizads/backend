// Wrapper for unstable_getServerSession https://next-auth.js.org/configuration/nextjs

import { getToken } from "next-auth/jwt";
import type { IncomingMessage } from "http";

type ExpressRequestWithCookies = IncomingMessage & {
  cookies: Partial<Record<string, string>>;
};

// Next API route example - /pages/api/restricted.ts
export const getServerAuthSession = async (ctx: {
  req: ExpressRequestWithCookies;
}) => {
  const token = await getToken({
    req: ctx.req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  return token
    ? {
        user: {
          id: token.id as string,
          name: token.name,
          email: token.email,
        },
        url: token.url,
        // expires: new Date(token?.exp * 1000).toISOString(),
      }
    : null;
};
