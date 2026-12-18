import { ArrowUpRight, ChevronDown } from "lucide-react";
import { SetStateAction } from "react";

type Props = {
  chartMode: string;
  setChartMode: React.Dispatch<SetStateAction<string>>;
  charts: Record<string, string>;
  range: string;
  setRange: React.Dispatch<SetStateAction<string>>;
  points: string;
};

export const AssetGrowth = (props: Props) => {
  const { chartMode, setChartMode, charts, range, setRange, points } = props;

  return (
    <section className="panel chart-panel">
      <div className="panel-heading chart-heading">
        <div>
          <div className="panel-title-row">
            <h2>{chartMode}</h2>
            <button className="select-button">
              すべての資産 <ChevronDown size={14} />
            </button>
          </div>
          <div className="chart-total">
            ¥12,486,320{" "}
            <span className="trend positive">
              <ArrowUpRight size={14} />
              2.33%
            </span>
          </div>
          <div className="chart-caption">前期間比 ¥284,320</div>
        </div>
        <div className="chart-controls">
          <div className="segmented-control">
            {["資産推移", "損益"].map((mode) => (
              <button
                key={mode}
                className={chartMode === mode ? "selected" : ""}
                onClick={() => setChartMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="range-control">
            {Object.keys(charts).map((item) => (
              <button
                key={item}
                onClick={() => setRange(item)}
                className={range === item ? "range-selected" : ""}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="chart-wrap">
        <div className="chart-ylabels">
          <span>¥13M</span>
          <span>¥12M</span>
          <span>¥11M</span>
          <span>¥10M</span>
        </div>
        <div className="chart-plot">
          <div className="chart-gridlines">
            <i />
            <i />
            <i />
            <i />
          </div>
          <svg
            className="asset-chart"
            viewBox="0 0 588 126"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${range}の資産推移グラフ`}
          >
            <defs>
              <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#3867ed" stopOpacity=".18" />
                <stop offset="100%" stopColor="#3867ed" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              points={`0,126 ${points} 588,126`}
              fill="url(#chart-fill)"
            />
            <polyline
              points={points}
              fill="none"
              stroke="#3867ed"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx="588"
              cy="3"
              r="4.5"
              fill="#3867ed"
              stroke="white"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="chart-xlabels">
            <span>10/12</span>
            <span>10/19</span>
            <span>10/26</span>
            <span>11/02</span>
            <span>11/10</span>
          </div>
        </div>
      </div>
    </section>
  );
};
