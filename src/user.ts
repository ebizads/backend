import { Router } from "express";
import { getLoggedInUser, isUserAuthenticated } from "./utils/userHelpers";
import { prisma } from "./server/db/client"; // adjust path

const router = Router();

export interface User {
  username: string;
  password: string;
  email: string | null;
  name: string | null;
  role: string | null;
  user_type: string | null;
}

export async function createUser(payload: User): Promise<User> {
  const user = await prisma.user.create({
    data: {
      ...payload,
    },
  });

  return user;
}

export async function updateUser(
  payload: Partial<User>,
  id: string,
): Promise<User> {
  const user = await prisma.user.update({
    where: {
      id,
    },
    data: {
      ...payload,
    },
  });

  return user;
}

export async function deleteUser(id: string): Promise<string> {
  const user = await prisma.user.update({
    where: {
      id,
    },
    data: {
      deleted: true,
    },
  });

  return "Deleted Successfully";
}

export async function getUser(id: string): Promise<User | null> {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  return user;
}

/**
 * Current user
 */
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

/**
 * Create User
 */
router.post("/", async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const payload: User = req.body;

    const user_details = createUser(payload);

    res.status(200).json(user_details);
    res.json({ user });
  } catch (error) {
    console.error("❌ Error creating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Update User
 */
router.delete("/:id", async (req, res) => {
  try {
    const user = await getLoggedInUser(req);
    const id = req.params.id;

    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (!id) {
      return res.status(401).json({ error: "Id is required!" });
    }

    const response = deleteUser(id);

    res.status(200).json(response);
    res.json({ user });
  } catch (error) {
    console.error("❌ Error creating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Update User
 */
router.get("/:id", async (req, res) => {
  try {
    const user = await getLoggedInUser(req);
    const id = req.params.id;

    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (!id) {
      return res.status(401).json({ error: "Id is required!" });
    }

    const user_details = await getUser(id);

    if (!user_details) {
      return res.status(401).json({ error: "User not found!" });
    }

    res.status(200).json(user_details);
    res.json({ user });
  } catch (error) {
    console.error("❌ Error creating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
