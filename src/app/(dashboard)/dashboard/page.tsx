import { redirect } from "next/navigation";
import { DashboardForm } from "./Dashboard.form";
import { getAuthCookie } from "@/lib/auth/cookie";

type User = {
  name: string;
  email: string;
  role: "user" | "admin";
};

export default async function DashboardPage() {
  let user: User | null = null;
  try {
    const token = await getAuthCookie();

    const res = await fetch("http://localhost:3000/api/me", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: `auth_token=${token}`,
      },
      cache: "no-store",
    });

    // 認証できない場合
    if (!res.ok) {
      redirect("/login");
    }
    user = await res.json();
  } catch (e: unknown) {
    console.error("e", e);

    return <div>データ取得中にネットワークエラーが発生しました。</div>;
  }

  if (!user) {
    redirect("/login");
  }

  return <DashboardForm user={user} />;
}
