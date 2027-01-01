import { redirect } from "next/navigation";
import { DashboardForm } from "./Dashboard.form";
import { getAuthCookie } from "@/lib/auth/cookie";

type User = {
  name: string;
  email: string;
  role: "user" | "admin";
};

/**
 * ログイン中のユーザーが保有している資産の推移
 * @returns
 */
export default async function DashboardPage() {
  let user: User | null = null;
  let isUnauthorized = false;

  try {
    const token = await getAuthCookie();
    const res = await fetch("http://localhost:3000/api/me", {
      method: "GET",
      headers: {
        Cookie: `auth_token=${token}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    // 認証できない場合
    if (!res.ok) {
      isUnauthorized = true;
    }
    user = await res.json();
  } catch (e: unknown) {
    console.error("e", e);

    return <div>データ取得中にネットワークエラーが発生しました。</div>;
  }

  if (isUnauthorized) {
    redirect("/login");
  }

  if (!user) {
    redirect("/login");
  }

  return <DashboardForm user={user} />;
}
