"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  createChart,
  AreaSeries,
  ColorType,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import { Periods, stockPriceHistory } from "@/types/stock";

type StockChartProps = {
  priceHistories: stockPriceHistory[];
  period: Periods; // string ではなく ChartRange にする
};

const DAY_SECONDS = 24 * 60 * 60;

const RANGE_SECONDS: Record<Exclude<Periods, "ALL">, number> = {
  "1D": 1 * DAY_SECONDS,
  "1W": 7 * DAY_SECONDS,
  "1M": 30 * DAY_SECONDS,
  "3M": 90 * DAY_SECONDS,
  "1Y": 365 * DAY_SECONDS,
};

export const AssetChart = ({ priceHistories, period }: StockChartProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  // priceHistories を Lightweight Charts 用のデータ形式に変換
  const chartData = useMemo(() => {
    if (!priceHistories || priceHistories.length === 0) return [];

    const JST_OFFSET = 9 * 60 * 60; // 日本時間 (+9時間) に合わせる

    const mapped = priceHistories.map((item) => ({
      time: (Math.floor(new Date(item.created_at).getTime() / 1000) +
        JST_OFFSET) as UTCTimestamp,
      value: Number(item.price),
    }));

    mapped.sort((a, b) => a.time - b.time);

    return mapped.filter(
      (item, index, self) => index === 0 || item.time > self[index - 1].time,
    );
  }, [priceHistories]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: "#ffffff" },
        textColor: "#333333",
        attributionLogo: false,
      },
      width: container.clientWidth,
      rightPriceScale: {
        borderColor: "#e0e3eb",
      },
      timeScale: {
        borderColor: "#e0e3eb",
        timeVisible: true,
        secondsVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
      },
    });

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#2962FF",
      topColor: "rgba(41, 98, 255, 0.28)",
      bottomColor: "rgba(41, 98, 255, 0.0)",
      lineWidth: 2,
    });

    chartRef.current = chart;
    seriesRef.current = areaSeries;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // データのセット
  useEffect(() => {
    if (!seriesRef.current) return;
    seriesRef.current.setData(chartData);
  }, [chartData]);

  // 表示範囲の更新
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || chartData.length === 0) return;

    if (period === "ALL") {
      chart.timeScale().fitContent();
      return;
    }

    const firstTime = chartData[0].time;
    const lastTime = chartData[chartData.length - 1].time;
    const fromTime = Math.max(
      firstTime,
      lastTime - RANGE_SECONDS[period],
    ) as UTCTimestamp;

    chart.timeScale().setVisibleRange({
      from: fromTime,
      to: lastTime,
    });
  }, [chartData, period]);

  return <div className="chart-wrap" ref={containerRef} />;
};
