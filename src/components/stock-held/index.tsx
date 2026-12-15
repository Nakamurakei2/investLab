import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

type Props = {
  holdings: any[];
};

export const StockHeld = (props: Props) => {
  const { holdings } = props;

  return (
    <section className="panel holdings-panel" id="holdings">
      <div className="panel-heading">
        <div>
          <h2>保有銘柄</h2>
          <p className="panel-description">現在保有している銘柄の一覧です</p>
        </div>
        <Link href="/portfolio" className="panel-link">
          すべて見る <ArrowRight size={15} />
        </Link>
      </div>
      <div className="holdings-table">
        <div className="table-header">
          <span>銘柄</span>
          <span>評価額</span>
          <span>前日比</span>
        </div>
        {holdings.map((s) => (
          <Link
            href={`/assets?symbol=${s.ticker}`}
            className="holding-row"
            key={s.ticker}
          >
            <span className="holding-identity">
              <span className={`ticker-icon ${s.color}`}>{s.initial}</span>
              <span>
                <strong>{s.name}</strong>
                <small>
                  {s.ticker} <i>·</i> {s.market}
                </small>
              </span>
            </span>
            <span className="holding-value">{s.value}</span>
            <span
              className={`holding-change ${s.up ? "positive" : "negative"}`}
            >
              {s.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{" "}
              {s.change}
            </span>
          </Link>
        ))}
      </div>
      <Link href="/portfolio" className="mobile-view-all">
        保有銘柄をすべて見る <ArrowRight size={15} />
      </Link>
    </section>
  );
};
