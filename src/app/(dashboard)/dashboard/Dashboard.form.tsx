"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus, ShieldCheck } from "lucide-react";
import { StockHeld } from "@/components/stock-held";
import { RecentTransactions } from "@/components/recent-transactions";
import { AssetGrowth } from "@/components/asset-growth";
import { StockHeldSummary } from "@/components/summary-card/stock-head";
import { Available } from "@/components/summary-card/available";
import { OperationProfit } from "@/components/summary-card/operation-profit";
import { NetAsset } from "@/components/summary-card/net-asset";

type User = {
  name: string;
  email: string;
  role: "user" | "admin";
};

type Props = {
  user: User;
};

const holdings = [
  {
    ticker: "7203",
    name: "トヨタ自動車",
    market: "東証 · 日本株",
    value: "¥1,284,000",
    change: "+2.41%",
    up: true,
    initial: "T",
    color: "toyota",
  },
  {
    ticker: "AAPL",
    name: "Apple Inc.",
    market: "NASDAQ · 米国株",
    value: "$8,420.50",
    change: "+1.82%",
    up: true,
    initial: "●",
    color: "apple",
  },
  {
    ticker: "8306",
    name: "三菱UFJフィナンシャルG",
    market: "東証 · 日本株",
    value: "¥876,400",
    change: "−0.64%",
    up: false,
    initial: "M",
    color: "mufg",
  },
  {
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    market: "NASDAQ · 米国株",
    value: "$5,216.00",
    change: "+4.26%",
    up: true,
    initial: "N",
    color: "nvidia",
  },
];
const transactions = [
  {
    symbol: "7203",
    name: "トヨタ自動車",
    kind: "買付",
    date: "今日 10:42",
    amount: "¥428,000",
    type: "buy",
  },
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    kind: "買付",
    date: "昨日 14:18",
    amount: "$2,104.00",
    type: "buy",
  },
  {
    symbol: "9984",
    name: "ソフトバンクグループ",
    kind: "売却",
    date: "11月08日",
    amount: "¥312,500",
    type: "sell",
  },
];
const charts: Record<string, string> = {
  "1W": "0,114 35,106 68,109 103,81 137,87 172,70 207,80 241,57 276,69 310,49 345,54 380,31 414,43 449,22 483,34 518,10 552,20 588,3",
  "1M": "0,115 35,101 68,106 103,77 137,85 172,72 207,88 241,60 276,65 310,43 345,58 380,34 414,45 449,20 483,34 518,14 552,24 588,3",
  "3M": "0,111 35,96 68,105 103,91 137,76 172,88 207,66 241,73 276,52 310,58 345,38 380,47 414,28 449,36 483,20 518,27 552,11 588,3",
  "1Y": "0,115 35,104 68,112 103,88 137,95 172,71 207,84 241,68 276,76 310,48 345,57 380,39 414,45 449,28 483,39 518,14 552,19 588,3",
  ALL: "0,116 35,105 68,110 103,92 137,101 172,80 207,86 241,67 276,79 310,51 345,60 380,38 414,50 449,29 483,38 518,13 552,23 588,3",
};

export function DashboardForm(user: Props) {
  const { name, email, role } = user.user;
  const [range, setRange] = useState("1M"),
    [chartMode, setChartMode] = useState("資産推移");
  const points = charts[range];
  console.log("points", points);

  return (
    <div className="page-content dashboard-page">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            2026年11月10日 火曜日
          </div>
          <p className="page-subtitle">
            今日のポートフォリオの状況を確認しましょう。
          </p>
        </div>
        <button
          className="button button-primary"
          onClick={() =>
            document
              .getElementById("holdings")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <Plus size={17} />
          保有銘柄を見る
        </button>
      </div>
      <section className="summary-grid" aria-label="資産サマリー">
        <NetAsset />
        <OperationProfit />
        <StockHeldSummary />
        <Available />
      </section>
      <AssetGrowth
        chartMode={chartMode}
        setChartMode={setChartMode}
        charts={charts}
        range={range}
        setRange={setRange}
        points={points}
      />
      <div className="content-grid">
        <StockHeld holdings={holdings} />
        <RecentTransactions transactions={transactions} />
      </div>
      <div className="dashboard-footnote">
        <span>
          <ShieldCheck size={14} />
          これは投資シミュレーションです。実際の金融商品取引は行われません。
        </span>
        <Link href="/settings">
          シミュレーション設定 <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}
