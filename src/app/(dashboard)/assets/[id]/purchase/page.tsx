import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { getAllStocks } from "@/lib/api/stocks";
import { getAuthCookie } from "@/lib/auth/cookie";
import { PurchaseInput } from "@/components/purchase-input";

export default async function PurchasePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await getAuthCookie())) redirect("/login");
  const { id } = await params;
  const stocks = await getAllStocks();
  const stock = stocks.find((item) => item.id === id);
  if (!stock) notFound();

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
            <strong>
              {Number(stock.standard_price).toLocaleString("ja-JP")}
            </strong>
          </div>
          <div className="purchase-description">
            <span>銘柄の概要</span>
            <p>{stock.description || "概要情報はありません。"}</p>
          </div>
        </section>
        <section className="panel purchase-form">
          <div className="purchase-section-label">購入内容</div>
          <h2>購入数量を入力</h2>
          <p className="purchase-help">仮想資金を使用する購入画面です。</p>
          <PurchaseInput
            isFund={stock.category.includes("投資信託")}
            price={Number(stock.standard_price)}
            stockId={id}
          />
        </section>
      </div>
    </div>
  );
}
