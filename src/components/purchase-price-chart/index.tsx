"use client";

import { useState } from "react";
import { AssetChart } from "@/components/asset-chart";
import { periods, Periods, stockPriceHistory } from "@/types/stock";

type Props = {
  currentPrice: number;
  currency: string;
  priceHistories: stockPriceHistory[];
};

export function PurchasePriceChart({
  currentPrice,
  currency,
  priceHistories,
}: Props) {
  const [period, setPeriod] = useState<Periods>("1M");

  const format = (amount: number) =>
    new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "USD" ? 2 : 0,
    }).format(amount);

  return (
    <section className="panel purchase-chart-panel">
      <div className="purchase-chart-heading">
        <div>
          <div className="purchase-section-label">価格チャート</div>
          <strong>{format(currentPrice)}</strong>
          <p>画面イメージ用の参考表示</p>
        </div>
        <div
          className="purchase-chart-periods"
          role="group"
          aria-label="表示期間"
        >
          {periods.map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={period === item}
              className={period === item ? "selected" : ""}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <AssetChart priceHistories={priceHistories} period={period} />
      <p className="purchase-chart-caption">
        実際の過去価格データではありません。現在値・前日値をもとにした表示サンプルです。
      </p>
    </section>
  );
}
