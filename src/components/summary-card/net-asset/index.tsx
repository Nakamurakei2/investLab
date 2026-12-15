import { ArrowUpRight, MoreHorizontal, Wallet } from "lucide-react";

export const NetAsset = () => {
  return (
    <article className="summary-card balance-card">
      <div className="card-topline">
        <span className="card-label">
          <Wallet size={16} />
          総資産
        </span>
        <button className="quiet-icon" aria-label="総資産のオプション">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="metric-value">¥12,486,320</div>
      <div className="metric-foot">
        <span className="trend positive">
          <ArrowUpRight size={15} />
          ¥284,320 (2.33%)
        </span>
        <span className="subtle-text">先月比</span>
      </div>
      <div className="balance-sparkline">
        <svg
          viewBox="0 0 220 42"
          preserveAspectRatio="none"
          aria-label="総資産の上昇グラフ"
        >
          <path
            d="M0 34 C22 28 28 30 48 24 S76 31 96 17 S129 23 149 12 S180 18 194 7 S210 12 220 2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </div>
    </article>
  );
};
