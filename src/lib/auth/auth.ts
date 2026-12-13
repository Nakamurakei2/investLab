import { getUserById } from "@/repositories/useRepositories";
import { getAuthCookie } from "./cookie";
import { verifyToken } from "./jwt";
import { JWTPayload } from "jose";

/**
 * Cookieに格納された認証情報からuserIdを取得してuserデータを返す
 */
export async function getCurrentUser() {
  const token = await getAuthCookie();

  if (!token) {
    return null;
  }

  const payload: JWTPayload | null = await verifyToken(token);
  if (
    !payload ||
    typeof payload.userId !== "string" ||
    payload.userId.length === 0
  ) {
    return null;
  }

  const user = await getUserById(payload.userId);
  return user;
}
