import { getAllStocks } from "@/lib/api/stocks";
import AssetsForm from "./AssetForm";
import { getAllFavorites } from "@/lib/api/favorites";
import { redirect } from "next/navigation";
import { getAuthCookie } from "@/lib/auth/cookie";

export default async function AssetsPage() {
  const token = await getAuthCookie();
  if (!token) {
    redirect("/login");
  }

  const [stockResult, favoriteResult] = await Promise.allSettled([
    getAllStocks(),
    getAllFavorites(),
  ]);
  console.log("stockResult", stockResult);

  if (stockResult.status === "rejected") {
    console.error("銘柄取得エラー", stockResult.reason);
    return (
      <AssetsForm
        stocks={[]}
        initialFavorites={[]}
        errorMessage="銘柄データの取得に失敗しました。再度読み込んでください。"
      />
    );
  }
  const favorites =
    favoriteResult.status === "fulfilled" ? favoriteResult.value : [];

  const warningMessage =
    favoriteResult.status === "rejected"
      ? "お気に入り情報の取得に失敗しました。"
      : undefined;

  return (
    <AssetsForm
      stocks={stockResult.value}
      initialFavorites={favorites}
      warningMessage={warningMessage}
    />
  );
}
