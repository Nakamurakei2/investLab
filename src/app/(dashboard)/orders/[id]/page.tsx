import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { getAuthCookie } from "@/lib/auth/cookie";
import { verifyToken } from "@/lib/auth/jwt";
import { pool } from "@/lib/db/pool";
import { HistoryOrder } from "@/types/stock";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await getAuthCookie();
  const user = token ? await verifyToken(token) : null;
  if (!user) redirect("/login");
  const { id } = await params;

  const result = await pool.query<HistoryOrder>(
    `SELECT
      o.id,
      o.brand_id,
      o.side,
      o.quantity,
      o.unit_price,
      o.total_amount,
      o.created_at,
      b.stock_name,
      b.stock_code,
      b.asset_type
    FROM order_history o
    JOIN brand_names b ON o.brand_id = b.id
    WHERE o.id = $1 AND o.user_id = $2`,
    [id, user.userId],
  );

  // 購入済の商品情報
  const order = result.rows[0];
  if (!order) notFound();

  // 投資信託かどうか
  const isMutualFund = order.asset_type === "mutual_fund";

  // 通貨判定（米国株はUSD、それ以外はJPY）
  const currency = order.asset_type === "us_stock" ? "USD" : "JPY";

  // 金額を通貨フォーマットに変換
  const formatMoney = (value: string) =>
    new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency,
    }).format(Number(value));

  // 日本時間に変換
  const formattedDate = new Date(order.created_at).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo",
  });

  // 銘柄種別のラベル
  const assetTypeLabel =
    order.asset_type === "us_stock"
      ? "米国株"
      : order.asset_type === "jp_stock"
        ? "日本株"
        : "投資信託";

  /**
   * 注文詳細情報配列
   */
  const rows = [
    ["注文ID", `ORD-${order.id.slice(0, 8).toUpperCase()}`],
    ["売買区分", order.side === "buy" ? "買い" : "売り"],
    ["注文方法", "成行"],
    [
      "注文数量",
      `${Number(order.quantity).toLocaleString("ja-JP")} ${isMutualFund ? "口" : "株"}`,
    ],
    [isMutualFund ? "約定基準価額" : "約定単価", formatMoney(order.unit_price)],
    ["注文日時（日本時間）", formattedDate],
  ];

  return (
    <div className="page-content order-detail-page">
      <Link href="/orders" className="purchase-back">
        <ArrowLeft size={16} /> 注文履歴に戻る
      </Link>
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> ORDER DETAILS
          </div>
          <h1>注文詳細</h1>
          <p className="page-subtitle">仮想取引の注文内容を確認できます。</p>
        </div>
      </div>
      <section className="panel purchase-details">
        <div className="purchase-section-label">注文銘柄</div>
        <div className="purchase-stock-heading">
          <span className="purchase-stock-icon">
            <ClipboardList size={22} />
          </span>
          <div>
            <h2>{order.stock_name}</h2>
            <p>
              {order.stock_code ?? "ファンド"} · {assetTypeLabel}
            </p>
          </div>
          <span className="status-pill done">
            <i /> 約定済み
          </span>
        </div>
        <dl className="order-detail-list">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="purchase-price">
          <span>約定合計金額</span>
          <strong>{formatMoney(order.total_amount)}</strong>
        </div>
      </section>
      <div className="notice-card">
        <ShieldCheck size={17} />
        <span>
          <strong>シミュレーション環境について</strong>
          <small>
            仮想資金による取引です。実際の金融商品の注文は行われません。
          </small>
        </span>
      </div>
      <div style={{ marginTop: 20 }}>
        <Link
          href={`/assets/${encodeURIComponent(order.brand_id)}/purchase`}
          className="button button-primary"
        >
          <ShoppingCart size={16} /> 追加購入する
        </Link>
      </div>
    </div>
  );
}
