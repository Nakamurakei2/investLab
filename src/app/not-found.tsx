import Link from "next/link";
import { Activity, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <Link href="/dashboard" className="not-found-brand">
        <span className="brand-mark">
          <Activity size={19} />
        </span>
        <span className="brand-name">
          invest<span>lab</span>
        </span>
      </Link>
      <section className="not-found-content">
        <div className="not-found-code">404</div>
        <div className="eyebrow">
          <span className="eyebrow-dot" /> PAGE NOT FOUND
        </div>
        <h1>ページが見つかりません</h1>
        <p>
          URLが変更されたか、ページが削除された可能性があります。
          <br />
          入力内容をご確認いただくか、トップページからお探しください。
        </p>
        <div className="not-found-actions">
          <Link href="/dashboard" className="button button-primary">
            <ArrowLeft size={16} /> ダッシュボードへ
          </Link>
          <Link href="/assets" className="button button-secondary">
            <Search size={16} /> 銘柄を探す
          </Link>
        </div>
      </section>
      <p className="not-found-footnote">InvestLab · 投資シミュレーション</p>
    </main>
  );
}
