import { redirect } from "next/navigation";
import SettingsForm from "./SetingsForm";
import { getAuthCookie } from "@/lib/auth/cookie";
import { User } from "@/types/user";

export default async function SettingsPage() {
  let user: User | null = null;

  try {
    const token = await getAuthCookie();
    if (!token) {
      redirect("/login");
    }

    const res = await fetch("http://localhost:3000/api/me", {
      method: "GET",
      headers: {
        Cookie: `auth_token=${token}`,
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      redirect("/login");
    }

    user = await res.json();
  } catch (e: unknown) {
    console.error("e", e);
    redirect("/login");
  }

  if (!user) {
    redirect("/login");
  }

  return <SettingsForm user={user} />;
}
