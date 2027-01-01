import { Stock, stockPriceHistory } from "@/types/stock";

/**
 * 銘柄一覧取得API
 */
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

/**
 * 株価履歴取得API
 */
export const getStockPriceHistories = async (
  brandId: string,
): Promise<stockPriceHistory[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/${brandId}/stocks`, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`株価履歴情報の取得に失敗しました (status: ${res.status})`);
  }

  const stockPriceHistoriesData = await res.json();
  return stockPriceHistoriesData.priceHistories ?? [];
};
