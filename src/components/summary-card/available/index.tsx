import { ArrowRight, CircleDollarSign, MoreHorizontal } from "lucide-react";
import Link from "next/link";

export const Available = () => {
  return (
    <article className="summary-card cash-card">
      <div className="card-topline">
        <span className="card-label">
          <CircleDollarSign size={16} />
          投資可能額
        </span>
        <button className="quiet-icon" aria-label="投資可能額のオプション">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="metric-value">¥2,840,000</div>
      <div className="metric-foot">
        <span className="subtle-text">口座資金の</span>
        <span className="cash-percent">22.7%</span>
        <span className="subtle-text">を保有</span>
      </div>
      <Link href="/assets" className="text-link">
        銘柄を探す <ArrowRight size={14} />
      </Link>
    </article>
  );
};
