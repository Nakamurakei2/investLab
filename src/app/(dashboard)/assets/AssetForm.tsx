"use client";
import { TrendingUp } from "lucide-react";
import { SearchStock } from "@/components/search-stock";
import { Stock } from "@/types/stock";
import { Favorites } from "@/types/favorite";
import { toast } from "sonner";

export type Props = {
  stocks: Stock[];
  errorMessage?: string;
  initialFavorites: Favorites[];
  warningMessage?: string;
};

export default function AssetsForm(props: Props) {
  const { stocks, initialFavorites, errorMessage, warningMessage } = props;

  if (errorMessage) {
    toast.error(errorMessage);
  } else if (warningMessage) {
    toast.warning(warningMessage);
  }

  return (
    <div className="page-content">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            MARKET EXPLORER
          </div>
          <h1>銘柄を探す</h1>
          <p className="page-subtitle">
            日本株・米国株の銘柄を見つけて、ウォッチリストに追加できます。
          </p>
        </div>
      </div>
      {/* <section className="market-banner">
        <div className="market-banner-title">
          <span className="live-pill">
            <i />
            LIVE
          </span>
          <strong>マーケット概況</strong>
          <span className="market-updated">2026/11/10 15:30 更新</span>
        </div>
        <div className="market-tickers">
          <div>
            <span>日経平均</span>
            <strong>¥51,284.67</strong>
            <em className="positive">
              <ArrowUpRight size={14} />
              +0.82%
            </em>
          </div>
          <div>
            <span>TOPIX</span>
            <strong>3,412.08</strong>
            <em className="positive">
              <ArrowUpRight size={14} />
              +0.64%
            </em>
          </div>
          <div>
            <span>S&amp;P 500</span>
            <strong>6,812.44</strong>
            <em className="positive">
              <ArrowUpRight size={14} />
              +0.38%
            </em>
          </div>
          <div>
            <span>NASDAQ</span>
            <strong>23,461.80</strong>
            <em className="negative">
              <ArrowDownRight size={14} />
              −0.12%
            </em>
          </div>
        </div>
      </section> */}
      <SearchStock stocks={stocks} initialFavorites={initialFavorites} />
      <div className="watchlist-tip">
        <span className="tip-icon">
          <TrendingUp size={17} />
        </span>
        <span>
          <strong>気になる銘柄を保存</strong>
          <small>
            星マークを押すとウォッチリストに追加できます。売買機能はまだ準備中です。
          </small>
        </span>
      </div>
    </div>
  );
}
