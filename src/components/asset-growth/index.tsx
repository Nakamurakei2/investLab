import { ArrowUpRight, ChevronDown } from "lucide-react";
import { SetStateAction } from "react";
import { AssetChart } from "../asset-chart";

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
  console.log("points!", points);
  const chartData = points
    .split(" ")
    .map((point, index) => {
      const [, rawValue] = point.split(",");
      const value = Number(rawValue);
      if (!Number.isFinite(value)) return null;
      const date = new Date(Date.UTC(2026, 0, index + 1));
      return {
        time: date.toISOString().slice(0, 10),
        value: 120 - value,
      };
    })
    .filter(
      (point): point is { time: string; value: number } => point !== null,
    );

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
      <AssetChart data={chartData} />
    </section>
  );
};
