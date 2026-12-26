"use client";
import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Download,
  Search,
} from "lucide-react";
const rows = [
  {
    date: "11月10日",
    time: "10:42",
    name: "トヨタ自動車",
    code: "7203",
    side: "買付",
    quantity: "100 株",
    price: "¥2,840",
    total: "¥284,000",
    type: "buy",
  },
  {
    date: "11月09日",
    time: "14:18",
    name: "Apple Inc.",
    code: "AAPL",
    side: "買付",
    quantity: "10 株",
    price: "$270.00",
    total: "$2,700.00",
    type: "buy",
  },
  {
    date: "11月08日",
    time: "13:02",
    name: "ソフトバンクグループ",
    code: "9984",
    side: "売却",
    quantity: "50 株",
    price: "¥6,250",
    total: "¥312,500",
    type: "sell",
  },
  {
    date: "11月07日",
    time: "11:30",
    name: "NVIDIA Corporation",
    code: "NVDA",
    side: "買付",
    quantity: "8 株",
    price: "$160.00",
    total: "$1,280.00",
    type: "buy",
  },
  {
    date: "11月05日",
    time: "09:52",
    name: "三菱UFJ FG",
    code: "8306",
    side: "買付",
    quantity: "200 株",
    price: "¥1,810",
    total: "¥362,000",
    type: "buy",
  },
];
export default function TransactionsPage() {
  const [filter, setFilter] = useState("すべて"),
    [query, setQuery] = useState("");
  const visible = rows.filter(
    (r) =>
      (filter === "すべて" ||
        (filter === "買付" ? r.type === "buy" : r.type === "sell")) &&
      `${r.name} ${r.code}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="page-content">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            ACTIVITY LOG
          </div>
          <h1>取引履歴</h1>
          <p className="page-subtitle">
            これまでのシミュレーション取引を一覧で確認できます。
          </p>
        </div>
        <button className="button button-secondary">
          <Download size={16} />
          CSV出力
        </button>
      </div>
      <div className="transaction-highlights">
        <div>
          <span>今月の取引回数</span>
          <strong>
            18 <small>件</small>
          </strong>
          <em>前月比 +4件</em>
        </div>
        <div>
          <span>買付合計</span>
          <strong>¥2,486,500</strong>
          <em className="positive">今月のシミュレーション</em>
        </div>
        <div>
          <span>売却合計</span>
          <strong>¥1,120,800</strong>
          <em>今月のシミュレーション</em>
        </div>
      </div>
      <section className="panel transactions-panel">
        <div className="browser-toolbar">
          <div>
            <h2>取引明細</h2>
            <p className="panel-description">約定済みのシミュレーション取引</p>
          </div>
          <div className="transaction-tools">
            <label className="asset-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="銘柄を検索"
              />
            </label>
            <button className="sort-button">
              <CalendarDays size={14} /> 2026年11月
            </button>
          </div>
        </div>
        <div className="filter-row">
          <div className="filter-tabs">
            {["すべて", "買付", "売却"].map((x) => (
              <button
                key={x}
                className={filter === x ? "filter-active" : ""}
                onClick={() => setFilter(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <span className="result-count">{visible.length}件</span>
        </div>
        <div className="transactions-table">
          <div className="transactions-head">
            <span>取引日</span>
            <span>銘柄</span>
            <span>売買</span>
            <span>数量・単価</span>
            <span>約定金額</span>
          </div>
          {visible.map((x) => (
            <div className="transaction-row" key={x.code}>
              <span className="transaction-date">
                <strong>{x.date}</strong>
                <small>{x.time}</small>
              </span>
              <span className="transaction-security">
                <strong>{x.name}</strong>
                <small>{x.code}</small>
              </span>
              <span
                className={`side-badge ${x.type === "buy" ? "side-buy" : "side-sell"}`}
              >
                {x.type === "buy" ? (
                  <ArrowDownRight size={14} />
                ) : (
                  <ArrowUpRight size={14} />
                )}{" "}
                {x.side}
              </span>
              <span className="transaction-unit">
                <strong>{x.quantity}</strong>
                <small>{x.price}</small>
              </span>
              <strong className="transaction-total">{x.total}</strong>
            </div>
          ))}
        </div>
        <div className="positions-bottom">
          <span>全18件のうち{visible.length}件を表示</span>
          <button className="panel-link">
            すべて表示 <span>→</span>
          </button>
        </div>
      </section>
      <p className="page-disclaimer">
        表示されている取引はデモデータです。実際の金融商品取引は行われていません。
      </p>
    </div>
  );
}
