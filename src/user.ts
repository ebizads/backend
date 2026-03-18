import { Router } from "express";
import { getLoggedInUser, isUserAuthenticated } from "./utils/userHelpers";

const router = Router();

router.get("/me", async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    res.json({ user });
  } catch (error) {
    console.error("❌ Error getting current user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
