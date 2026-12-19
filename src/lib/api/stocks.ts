/**
 * 銘柄一覧取得API
 */

import { Stock } from "@/types/stock";

export const getAllStocks = async (): Promise<Stock[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

  const res = await fetch(`${baseUrl}/api/stocks`, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`銘柄一覧の取得に失敗しました (status: ${res.status})`);
  }

  const data = await res.json();
  return data.stocks ?? [];
};
