import { ArrowUpRight, CircleDollarSign } from "lucide-react";

export const OperationProfit = () => {
  return (
    <article className="summary-card">
      <div className="card-topline">
        <span className="card-label">
          <CircleDollarSign size={16} />
          運用損益
        </span>
        <span className="tiny-badge badge-green">含み益</span>
      </div>
      <div className="metric-value">+¥1,248,620</div>
      <div className="metric-foot">
        <span className="trend positive">
          <ArrowUpRight size={15} />
          +11.12%
        </span>
        <span className="subtle-text">取得金額比</span>
      </div>
      <div className="mini-progress">
        <span style={{ width: "68%" }} />
      </div>
      <div className="mini-foot">
        <span>含み益の割合</span>
        <span>68%</span>
      </div>
    </article>
  );
};
