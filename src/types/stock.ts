export type Stock = {
  id: string;
  stock_name: string;
  stock_code: string;
  asset_type: string;
  standard_price: number;
  previous_price: number;
  category: string;
  description: string;
  detail_summary: string | null;
  dividend_yield: number;
  expense_ratio: number;
  trading_unit: number;
  risk_level: number;
};

export type Order = {
  id: string;
  asset_type: string;
  average_price: string;
  created_at: Date;
  quantity: string;
  standard_price: string;
  stock_code: string;
  stock_name: string;
};

export type HistoryOrder = {
  id: string;
  asset_type: string;
  brand_id: string;
  created_at: Date;
  quantity: string;
  side: "buy" | "sell";
  stock_name: string;
  stock_code: string;
  total_amount: string;
  unit_price: string;
};

export type stockPriceHistory = {
  price: string;
  created_at: string;
};

export const periods = ["1D", "1W", "1M", "3M", "1Y", "ALL"] as const;
export type Periods = (typeof periods)[number];
