"use client";

import { ERROR_MESSAGES } from "@/constrants/error-messages";
import { Stock } from "@/types/stock";
import { ArrowDownRight, ArrowUpRight, Search, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type InitialFavoritesResponse = {
  brand_id: string;
};

type Props = {
  stocks: Stock[];
  initialFavorites?: InitialFavoritesResponse[];
};

export const SearchStock = (props: Props) => {
  const { stocks, initialFavorites } = props;

  // 入力値
  const [query, setQuery] = useState("");
  // 「すべて」「日本株」「米国株」「投資信託」
  const [market, setMarket] = useState("すべて");
  // 初期値にDBから渡された initialFavorites から brand_id の配列を抽出してセット
  const [watch, setWatch] = useState<string[]>(() =>
    Array.isArray(initialFavorites)
      ? initialFavorites.map((item) => item.brand_id)
      : [],
  );
  // 通信中の銘柄IDを保持して二重送信を防止
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const filtered = useMemo(
    () =>
      stocks.filter(
        (x) =>
          (market === "すべて" ||
            (market === "日本株"
              ? x.category.includes("日本")
              : market === "米国株"
                ? x.category.includes("米国")
                : x.category.includes("投資信託"))) &&
          `${x.stock_name} ${x.stock_code} ${x.category}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [market, query, stocks],
  );

  // 星ボタン押下時のDB登録・削除（楽観的UI更新＋エラー時ロールバック）
  const handleToggleFavorite = async (stockId: string) => {
    if (pendingIds.includes(stockId)) return;

    const currentlyFavorite = watch.includes(stockId);

    setPendingIds((prev) => [...prev, stockId]);
    setWatch((prev) =>
      currentlyFavorite
        ? prev.filter((id) => id !== stockId)
        : [...prev, stockId],
    );

    try {
      const res = await fetch("/api/favorites", {
        method: currentlyFavorite ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ baseId: stockId }),
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) {
        throw new Error("お気に入りの更新に失敗しました");
      }
    } catch (e: unknown) {
      // 失敗時は元の状態に戻す
      setWatch((prev) =>
        currentlyFavorite
          ? [...prev, stockId]
          : prev.filter((id) => id !== stockId),
      );
      console.error(e);

      if (e instanceof Error && e.name === "TimeoutError") {
        toast.error(ERROR_MESSAGES.COMMON.TIMEOUT_ERORR);
        return;
      }
      toast.error(ERROR_MESSAGES.COMMON.INTERNAL_SERVER_ERROR);
    } finally {
      setPendingIds((prev) => prev.filter((id) => id !== stockId));
    }
  };

  return (
    <section className="panel asset-browser">
      <div className="browser-toolbar">
        <div>
          <h2>人気の銘柄</h2>
          <p className="panel-description">マーケットで注目されている銘柄</p>
        </div>
        <label className="asset-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="銘柄名・コードで検索"
            aria-label="銘柄名・コードで検索"
          />
        </label>
      </div>
      <div className="filter-row">
        <div className="filter-tabs">
          {["すべて", "日本株", "米国株", "投資信託"].map((x) => (
            <button
              type="button"
              className={market === x ? "filter-active" : ""}
              key={x}
              onClick={() => setMarket(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <span className="result-count">{filtered.length} 銘柄</span>
      </div>
      <div className="asset-table">
        <div className="asset-table-head">
          <span>銘柄</span>
          <span>価格</span>
          <span>前日比</span>
          <span>カテゴリ</span>
          <span />
        </div>
        {filtered.map((x) => {
          const isFavorite = watch.includes(x.id);
          const isPending = pendingIds.includes(x.id);
          const isUp = Number(x.standard_price) >= Number(x.previous_price);
          const change =
            Math.trunc(
              Number(x.standard_price) - Number(x.previous_price) * 100,
            ) / 100;

          return (
            <div className="asset-row" key={x.id}>
              <span className="asset-name-cell">
                <span>
                  <Link
                    className="asset-row-link"
                    href={`/assets/${encodeURIComponent(x.id)}/purchase`}
                  >
                    <strong>{x.stock_name}</strong>
                  </Link>
                  <small>
                    {x.stock_code} <i>·</i> {x.category}
                    <i>·</i>
                  </small>
                </span>
              </span>
              <strong className="asset-price">{x.standard_price}</strong>
              <span
                className={`asset-change ${isUp ? "positive" : "negative"}`}
              >
                {isUp ? (
                  <ArrowUpRight size={14} />
                ) : (
                  <ArrowDownRight size={14} />
                )}{" "}
                {change}
              </span>
              <span className="asset-category">{x.category}</span>

              {/* 星ボタン */}
              <button
                type="button"
                disabled={isPending}
                className={`watch-button ${isFavorite ? "watch-on" : ""}`}
                aria-label={`${x.stock_name}をウォッチリスト${
                  isFavorite ? "から削除" : "に追加"
                }`}
                onClick={() => handleToggleFavorite(x.id)}
              >
                <Star size={16} fill={isFavorite ? "currentColor" : "none"} />
              </button>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="empty-filter">該当する銘柄が見つかりませんでした。</div>
      )}
      <div className="browser-footer">
        <span>表示中の価格はシミュレーション用のサンプルデータです。</span>
        {/* <button type="button">
          もっと見る <ChevronRight size={15} />
        </button> */}
      </div>
    </section>
  );
};
