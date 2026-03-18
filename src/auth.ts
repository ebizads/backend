import { Router, Request, Response } from "express";
import { prisma } from "./server/db/client"; // adjust path
import bcrypt from "bcrypt";
import dayjs from "dayjs";
import crypto from "crypto";
import { decryptToken, encryptToken } from "./utils/functions";
import { authenticateUser } from "./middleware"; // 👈 new middleware

const router = Router();

/**
 * 🔐 Login Route
 */
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res
      .status(400)
      .json({ error: "Username and password are required" });

  try {
    const user = await prisma.user.findFirst({ where: { username } });
    if (!user) return res.status(401).json({ error: "Account not found" });

    const now = new Date();

    // 🔒 Check lock
    if (user.lockedUntil && now <= user.lockedUntil) {
      return res.status(403).json({
        error: `Account locked until ${dayjs(user.lockedUntil).format()}`,
      });
    }

    const isValid = bcrypt.compareSync(password, user.password);
    if (!isValid) {
      const attempts = (user.attempts || 0) + 1;
      let updateData: any = { attempts };

      if (attempts >= 3) {
        updateData = {
          lockedUntil: dayjs().add(1, "hour").toDate(),
          lockedReason: "Too many attempts, account locked",
          lockedAt: now,
          attempts: 0,
        };
      }

      await prisma.user.update({ where: { id: user.id }, data: updateData });
      return res.status(401).json({ error: "Incorrect password" });
    }

    // ✅ Reset lock attempts
    await prisma.user.update({
      where: { id: user.id },
      data: {
        attempts: 0,
        lockedUntil: null,
        lockedReason: null,
        lockedAt: null,
      },
    });

    // 🧩 Create session
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const expires = dayjs().add(1, "hour").toDate();
    const encrypted = encryptToken(sessionToken, process.env.API_SECRET!);

    await prisma.session.create({
      data: {
        userId: user.id,
        sessionToken,
        expires,
      },
    });

    // 🍪 Set cookie
    res.cookie("sessionToken", encrypted, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires,
    });

    const userReturn = {
      id: user.id,
      username: user.username,
      lodgeNo: user.lodgeNo,
      role: user.role,
      district: user.district,
    };

    return res.json({ message: "Login successful", user: userReturn });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * 🚪 Logout Route
 */
router.post("/logout", async (req, res) => {
  try {
    const encryptedToken = req.cookies.sessionToken;

    if (encryptedToken) {
      const sessionToken = decryptToken(
        encryptedToken,
        process.env.API_SECRET!
      );
      await prisma.session.deleteMany({ where: { sessionToken } });
    }

    res.clearCookie("sessionToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.json({ message: "Logout successful" });
  } catch (err: any) {
    console.error("Logout error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * 👤 Example Protected Route
 * Returns currently logged-in user data
 */
router.get(
  "/me",
  authenticateUser,
  async (req: Request & { user?: any }, res: Response) => {
    return res.json({ user: req.user });
  }
);

export default router;
