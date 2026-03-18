import { prisma } from "../server/db/client";
import { decryptToken } from "./functions";

export interface LoggedInUser {
  id: string;
  username: string;
  lodgeNo: string | null;
  role: string | null;
  district: string | null; // Add district field
  name: string | null;
}

/**
 * Get the logged-in user's lodgeNo from session
 */
export async function getLoggedInUserLodgeNo(req: any): Promise<string | null> {
  try {
    const encryptedToken = req.cookies.sessionToken;
    if (!encryptedToken) {
      console.log("❌ No session token found");
      return null;
    }

    // Decrypt the session token
    const sessionToken = decryptToken(encryptedToken, process.env.API_SECRET!);

    // Find the session and get the user's lodgeNo
    const session = await prisma.session.findFirst({
      where: {
        sessionToken,
        expires: { gt: new Date() }, // Make sure session is not expired
      },
      include: {
        user: {
          select: {
            id: true,
            lodgeNo: true,
            username: true,
            role: true,
            district: true, // Include district
          },
        },
      },
    });

    if (!session || !session.user) {
      console.log("❌ No valid session found");
      return null;
    }

    console.log("✅ Found user lodgeNo:", session.user.lodgeNo);
    return session.user.lodgeNo;
  } catch (error) {
    console.error("❌ Error getting logged-in user's lodgeNo:", error);
    return null;
  }
}

/**
 * Get the full logged-in user object with lodgeNo, role, and district
 */
export async function getLoggedInUser(req: any): Promise<LoggedInUser | null> {
  try {
    const encryptedToken = req.cookies.sessionToken;
    if (!encryptedToken) return null;

    const sessionToken = decryptToken(encryptedToken, process.env.API_SECRET!);

    const session = await prisma.session.findFirst({
      where: {
        sessionToken,
        expires: { gt: new Date() },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            lodgeNo: true,
            lodge_no: true,
            role: true,
            district: true, // Include district
            name: true,
            // Add other fields you need but exclude password
          },
        },
      },
    });

    return session?.user || null;
  } catch (error) {
    console.error("Error getting logged-in user:", error);
    return null;
  }
}

/**
 * Get the logged-in user's role from session
 */
export async function getLoggedInUserRole(req: any): Promise<string | null> {
  try {
    const user = await getLoggedInUser(req);
    return user?.role || null;
  } catch (error) {
    console.error("❌ Error getting logged-in user's role:", error);
    return null;
  }
}

/**
 * Get the logged-in user's district from session
 */
export async function getLoggedInUserDistrict(
  req: any
): Promise<string | null> {
  try {
    const user = await getLoggedInUser(req);
    return user?.district || null;
  } catch (error) {
    console.error("❌ Error getting logged-in user's district:", error);
    return null;
  }
}

/**
 * Check if user is authenticated (has valid session)
 */
export async function isUserAuthenticated(req: any): Promise<boolean> {
  const user = await getLoggedInUser(req);
  return user !== null;
}

/**
 * Get user ID from session
 */
export async function getLoggedInUserId(req: any): Promise<string | null> {
  const user = await getLoggedInUser(req);
  return user?.id || null;
}

/**
 * Check if user has specific role
 */
export async function userHasRole(
  req: any,
  requiredRole: string
): Promise<boolean> {
  try {
    const userRole = await getLoggedInUserRole(req);
    return userRole === requiredRole;
  } catch (error) {
    console.error("❌ Error checking user role:", error);
    return false;
  }
}

/**
 * Check if user has any of the specified roles
 */
export async function userHasAnyRole(
  req: any,
  allowedRoles: string[]
): Promise<boolean> {
  try {
    const userRole = await getLoggedInUserRole(req);
    return userRole ? allowedRoles.includes(userRole) : false;
  } catch (error) {
    console.error("❌ Error checking user roles:", error);
    return false;
  }
}

/**
 * Check if user belongs to specific district
 */
export async function userBelongsToDistrict(
  req: any,
  requiredDistrict: string
): Promise<boolean> {
  try {
    const userDistrict = await getLoggedInUserDistrict(req);
    return userDistrict === requiredDistrict;
  } catch (error) {
    console.error("❌ Error checking user district:", error);
    return false;
  }
}

/**
 * Check if user belongs to any of the specified districts
 */
export async function userBelongsToAnyDistrict(
  req: any,
  allowedDistricts: string[]
): Promise<boolean> {
  try {
    const userDistrict = await getLoggedInUserDistrict(req);
    return userDistrict ? allowedDistricts.includes(userDistrict) : false;
  } catch (error) {
    console.error("❌ Error checking user districts:", error);
    return false;
  }
}
