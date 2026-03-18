import { Request, Response, NextFunction } from "express";
import { prisma } from "./server/db/client";
import { decryptToken } from "./utils/functions";
import dayjs from "dayjs";

// Extend Request interface to include user property
interface AuthenticatedRequest extends Request {
  user?: any;
}

export async function authenticateUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const encrypted = req.cookies.sessionToken;
    if (!encrypted) return res.status(401).json({ error: "Not authenticated" });

    const token = decryptToken(encrypted, process.env.API_SECRET!);

    const session = await prisma.session.findUnique({
      where: { sessionToken: token },
      include: { user: true }, // 👈 load user data
    });

    if (!session || dayjs().isAfter(session.expires))
      return res.status(401).json({ error: "Session expired or invalid" });

    // Attach user to the request object
    req.user = session.user;

    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(401).json({ error: "Authentication failed" });
  }
}
