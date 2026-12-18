type Stock = {
  id: string;
  stock_name: string;
  stock_code: string;
  asset_type: string;
  standard_price: number;
  previous_price: number;
  category: string;
  description: string;
};

/**
 * 銘柄一覧取得API
 */

export const getAllStocks = async (): Promise<Stock[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

  const res = await fetch(`${baseUrl}/api/stocks`, {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`銘柄一覧の取得に失敗しました (status: ${res.status})`);
  }

  const data = await res.json();
  return data.stocks ?? [];
};
