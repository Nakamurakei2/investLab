"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ChevronDown,
  CircleDashed,
  Clock3,
} from "lucide-react";
import { toast } from "sonner";
import { HistoryOrder } from "@/types/stock";

type Props = {
  orders: HistoryOrder[];
  warningMessage: string | null;
};

function formatOrderDate(dateValue: Date | string) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  }).format(date);
}

export default function OrdersHistoryForm(props: Props) {
  const { orders, warningMessage } = props;
  const [filter, setFilter] = useState("すべて");

  useEffect(() => {
    if (warningMessage) {
      toast.warning(warningMessage);
    }
  }, [warningMessage]);

  // 現在のDB構成（stock_held）では購入＝即時約定のためすべて「約定済み」扱い
  const formattedRows = orders.map((order) => {
    // 投資信託かどうか
    const isFund = order.asset_type === "mutual_fund";
    // 購入数
    const qty = Number(order.quantity);
    // 購入時の単価
    const avgPrice = Number(order.unit_price);
    // 投資信託：${購入数}口、個別株：${購入数}株
    const formattedQty = `${qty.toLocaleString("ja-JP")} ${isFund ? "口" : "株"}`;
    // 通過変換後の単価
    const formattedPrice =
      order.asset_type === "us_stock"
        ? `$${avgPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : `¥${Math.round(avgPrice).toLocaleString("ja-JP")}`;

    return {
      id: order.id, // 注文ID
      stockCode: order.stock_code, // 証券コード
      name: order.stock_name, // 商品名
      side: order.side ? "買い" : "売り", // 「買い」注文か「売り」注文か
      type: "成行",
      shares: formattedQty, // 保有数
      price: isFund ? `基準価額 ${formattedPrice}` : formattedPrice, // 購入時の単価
      date: formatOrderDate(order.created_at), // 購入日時
      status: "約定済み", // ステータス「状態」
      kind: "done" as "done" | "pending",
      assetType: order.asset_type, // 投資信託か個別株か
    };
  });

  //
  const visible = formattedRows.filter(
    (r) =>
      filter === "すべて" ||
      (filter === "約定待ち" ? r.kind === "pending" : r.kind === "done"),
  );

  const pendingCount = formattedRows.filter((r) => r.kind === "pending").length;
  const doneCount = formattedRows.filter((r) => r.kind === "done").length;

  return (
    <div className="page-content">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            ORDER ACTIVITY
          </div>
          <h1>注文履歴</h1>
          <p className="page-subtitle">
            シミュレーション注文の状態を確認できます。
          </p>
        </div>
        <div className="orders-live-tag">
          <CircleDashed size={15} />
          売却機能は準備中です
        </div>
      </div>

      <div className="order-summary">
        <div>
          <span>すべての注文</span>
          <strong>{String(formattedRows.length).padStart(2, "0")}</strong>
          <small>累計</small>
        </div>
        {/* <div>
          <span>約定待ち</span>
          <strong className="amber-text">
            {String(pendingCount).padStart(2, "0")}
          </strong>
          <small>確認待ち</small>
        </div>
        <div>
          <span>約定済み</span>
          <strong>{String(doneCount).padStart(2, "0")}</strong>
          <small>累計約定</small>
        </div> */}
      </div>

      <section className="panel orders-panel">
        <div className="browser-toolbar">
          <div>
            <h2>注文一覧</h2>
            <p className="panel-description">注文状況と詳細</p>
          </div>
          <button type="button" className="sort-button">
            期間：すべて <ChevronDown size={14} />
          </button>
        </div>

        {/* <div className="filter-row">
          <div className="filter-tabs">
            {["すべて", "約定待ち", "約定済み"].map((x) => (
              <button
                type="button"
                key={x}
                className={filter === x ? "filter-active" : ""}
                onClick={() => setFilter(x)}
              >
                {x}
                {x === "約定待ち" && pendingCount > 0 && (
                  <i className="tab-count">{pendingCount}</i>
                )}
              </button>
            ))}
          </div>
        </div> */}

        <div className="orders-table">
          <div className="orders-head">
            <span>銘柄</span>
            <span>売買</span>
            <span>注文内容</span>
            <span>注文日時</span>
            <span>ステータス</span>
          </div>

          {visible.length === 0 ? (
            <div className="empty-filter">
              {orders.length === 0 ? (
                <>
                  まだ注文履歴がありません。
                  <Link
                    href="/assets"
                    style={{ marginLeft: "8px", textDecoration: "underline" }}
                  >
                    銘柄一覧から購入する
                  </Link>
                </>
              ) : (
                "該当する注文はありません。"
              )}
            </div>
          ) : (
            visible.map((x) => (
              <div className="order-row" key={x.id}>
                <Link
                  href={`/orders/${encodeURIComponent(x.id)}`}
                  className="order-security"
                >
                  <span
                    className={`ticker-icon ${
                      x.assetType === "us_stock"
                        ? "apple"
                        : x.assetType === "mutual_fund"
                          ? "nvidia"
                          : "toyota"
                    }`}
                  >
                    {x.stockCode.slice(0, 1)}
                  </span>
                  <span>
                    <strong>{x.name}</strong>
                    <small>{x.stockCode}</small>
                  </span>
                </Link>
                <span className="side-badge side-buy">
                  <ArrowDownRight size={14} /> {x.side}
                </span>
                <span className="order-detail">
                  <strong>
                    {x.type}・{x.shares}
                  </strong>
                  <small>{x.price}</small>
                </span>
                <span className="order-date">{x.date}</span>
                <span className={`status-pill ${x.kind}`}>
                  <i />
                  {x.status}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="orders-foot">
          <span>{visible.length}件を表示</span>
          <button type="button" disabled>
            前へ
          </button>
          <button type="button" className="current-page">
            1
          </button>
          <button type="button" disabled>
            次へ
          </button>
        </div>
      </section>

      <div className="notice-card">
        <Clock3 size={17} />
        <span>
          <strong>シミュレーション環境について</strong>
          <small>
            InvestLabは仮想資金を使った投資シミュレーションです。実際の証券会社への発注は行われません。
          </small>
        </span>
      </div>
    </div>
  );
}
