import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

type Props = {
  transactions: any[];
};

export const RecentTransactions = (props: Props) => {
  const { transactions } = props;

  return (
    <section className="panel activity-panel">
      <div className="panel-heading">
        <div>
          <h2>最近の取引</h2>
          <p className="panel-description">直近のシミュレーション取引</p>
        </div>
        <Link href="/transactions" className="panel-link">
          すべて見る <ArrowRight size={15} />
        </Link>
      </div>
      <div className="activity-list">
        {transactions.map((t) => (
          <div className="activity-row" key={t.symbol}>
            <span className={`activity-icon ${t.type}`}>
              {t.type === "buy" ? (
                <ArrowDownRight size={17} />
              ) : (
                <ArrowUpRight size={17} />
              )}
            </span>
            <span className="activity-description">
              <strong>{t.name}</strong>
              <small>
                {t.symbol} <i>·</i> {t.date}
              </small>
            </span>
            <span className="activity-amount">
              <strong>{t.amount}</strong>
              <small className={t.type}>{t.kind}</small>
            </span>
          </div>
        ))}
      </div>
      <Link href="/orders" className="pending-order">
        <span className="pending-dot" />
        <span>
          <strong>未約定の注文</strong>
          <small>確認待ちの注文があります</small>
        </span>
        <span className="pending-count">2</span>
        <ArrowRight size={15} />
      </Link>
    </section>
  );
};
