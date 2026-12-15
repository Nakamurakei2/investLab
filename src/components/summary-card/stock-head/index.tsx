import { BriefcaseBusiness } from "lucide-react";

export const StockHeldSummary = () => {
  return (
    <article className="summary-card">
      <div className="card-topline">
        <span className="card-label">
          <BriefcaseBusiness size={16} />
          保有銘柄
        </span>
        <span className="tiny-badge badge-blue">2市場</span>
      </div>
      <div className="metric-value">
        12<span className="metric-unit">銘柄</span>
      </div>
      <div className="metric-foot">
        <span className="subtle-text">日本株 8銘柄</span>
        <span className="dot-separator">·</span>
        <span className="subtle-text">米国株 4銘柄</span>
      </div>
      <div className="market-split">
        <span className="japan-split" />
        <span className="us-split" />
      </div>
      <div className="mini-foot">
        <span>
          日本株 <b>67%</b>
        </span>
        <span>
          米国株 <b>33%</b>
        </span>
      </div>
    </article>
  );
};
