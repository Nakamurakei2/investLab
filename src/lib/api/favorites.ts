import { redirect } from "next/navigation";
import { getAuthCookie } from "../auth/cookie";
import { ErrorCodes } from "@/constrants/status-codes";

/**
 * お気に入り情報取得API
 */
export const getAllFavorites = async () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

  const token = await getAuthCookie();
  if (!token) {
    redirect("/login");
  }

  const res = await fetch(`${baseUrl}/api/favorites`, {
    method: "GET",
    headers: {
      Cookie: `auth_token=${token}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (res.status === ErrorCodes.UNAUTHORIZED) {
    redirect("/login");
  }

  if (!res.ok) {
    throw new Error(
      "お気に入り情報を取得できませんでした。再度読み込んでください。",
    );
  }

  const data = await res.json();
  return data;
};
