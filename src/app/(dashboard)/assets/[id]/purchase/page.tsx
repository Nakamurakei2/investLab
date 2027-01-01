import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { getAllStocks, getStockPriceHistories } from "@/lib/api/stocks";
import { getAuthCookie } from "@/lib/auth/cookie";
import { PurchaseInput } from "@/components/purchase-input";
import { PurchasePriceChart } from "@/components/purchase-price-chart";

export default async function PurchasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await getAuthCookie())) redirect("/login");
  const { id } = await params;

  const [stocks, stockPriceHistories] = await Promise.all([
    getAllStocks().catch((err) => {
      console.error("投資情報取得エラー：", err);
      return [];
    }),
    getStockPriceHistories(id).catch((err) => {
      console.error("履歴取得エラー:", err);
      return []; // エラー時は空配列にフォールバック
    }),
  ]);

  const stock = stocks.find((item) => item.id === id);
  if (!stock) notFound();

  // 履歴0件チェック
  // const hasHistories = stockPriceHistories.length > 0;
  // if (!hasHistories) ;

  const isFund = stock.asset_type === "mutual_fund";
  const isUsStock = stock.asset_type === "us_stock";
  const currency = isUsStock ? "USD" : "JPY";
  const formatPrice = (value: number) =>
    new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency,
      maximumFractionDigits: isUsStock ? 2 : 0,
    }).format(value);
  const riskLabels = ["低", "やや低", "中", "やや高", "高"];

  return (
    <div className="page-content purchase-page">
      <Link href="/assets" className="purchase-back">
        <ArrowLeft size={16} /> 銘柄一覧に戻る
      </Link>
      <div className="page-heading-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> PURCHASE SIMULATION
          </div>
          <h1>購入シミュレーション</h1>
          <p className="page-subtitle">
            銘柄情報を確認し、購入内容を入力します。
          </p>
        </div>
      </div>
      <PurchasePriceChart
        currentPrice={Number(stock.standard_price)}
        currency={currency}
        priceHistories={stockPriceHistories}
      />
      <div className="purchase-grid">
        <section className="panel purchase-details">
          <div className="purchase-section-label">銘柄情報</div>
          <div className="purchase-stock-heading">
            <span className="purchase-stock-icon">
              <ShoppingBag size={22} />
            </span>
            <div>
              <h2>{stock.stock_name}</h2>
              <p>
                {stock.stock_code} · {stock.category}
              </p>
            </div>
          </div>
          <div className="purchase-price">
            <span>参考価格</span>
            <strong>{formatPrice(Number(stock.standard_price))}</strong>
          </div>
          <div className="purchase-description">
            <span>銘柄の概要</span>
            <p>{stock.description || "概要情報はありません。"}</p>
          </div>
          {stock.detail_summary && (
            <div className="purchase-description">
              <span>商品について</span>
              <p>{stock.detail_summary}</p>
            </div>
          )}
          <dl className="order-detail-list">
            <div>
              <dt>売買単位</dt>
              <dd>
                {Number(stock.trading_unit).toLocaleString("ja-JP")}{" "}
                {isFund ? "口" : "株"}
              </dd>
            </div>
            {Number(stock.dividend_yield) > 0 && (
              <div>
                <dt>配当・分配金利回り</dt>
                <dd>{Number(stock.dividend_yield).toFixed(2)}%</dd>
              </div>
            )}
            {(isFund || stock.asset_type === "etf") && (
              <div>
                <dt>信託報酬</dt>
                <dd>{Number(stock.expense_ratio).toFixed(3)}%</dd>
              </div>
            )}
            <div>
              <dt>リスク目安</dt>
              <dd>
                {
                  riskLabels[
                    Math.max(0, Math.min(4, Number(stock.risk_level) - 1))
                  ]
                }
                （{stock.risk_level}/5）
              </dd>
            </div>
          </dl>
        </section>
        <section className="panel purchase-form">
          <div className="purchase-section-label">購入内容</div>
          <h2>購入数量を入力</h2>
          <p className="purchase-help">仮想資金を使用する購入画面です。</p>
          <PurchaseInput
            isFund={isFund}
            price={Number(stock.standard_price)}
            stockId={id}
          />
        </section>
      </div>
    </div>
  );
}
