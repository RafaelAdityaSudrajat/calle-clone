import { useId, useMemo, useState } from "react";
import {
  formatAnalyticsMoney,
  formatCompactIdr,
  formatWibShortDate,
  type DailyRevenuePoint,
} from "@/entities/analytics";
import { Card } from "@/shared/ui";

export interface AdminRevenueChartProps {
  data: DailyRevenuePoint[];
}

export const AdminRevenueChart = ({ data }: AdminRevenueChartProps) => {
  const gradientId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chartStats = useMemo(() => {
    const numericValues = data.map((d) => Number(d.revenue) || 0);
    const maxVal = Math.max(...numericValues, 0);
    // Beri ruang 15% di atas titik tertinggi agar garis tidak menempel ke atas
    const yMax = maxVal > 0 ? Math.ceil(maxVal * 1.15) : 100_000;

    let peakPoint: DailyRevenuePoint | null = null;
    let peakRevenue = 0;

    for (const item of data) {
      const val = Number(item.revenue) || 0;
      if (val > peakRevenue) {
        peakRevenue = val;
        peakPoint = item;
      }
    }

    return { yMax, maxVal, peakPoint, peakRevenue };
  }, [data]);

  const width = 760;
  const height = 240;
  const padLeft = 64;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = useMemo(() => {
    if (data.length === 0) return [];
    const divisor = Math.max(1, data.length - 1);

    return data.map((item, idx) => {
      const val = Number(item.revenue) || 0;
      const x =
        data.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / divisor) * plotW;
      const y = padTop + plotH - (val / chartStats.yMax) * plotH;

      return {
        ...item,
        idx,
        numericRevenue: val,
        x,
        y,
      };
    });
  }, [data, plotW, plotH, chartStats.yMax]);

  const linePath = useMemo(() => {
    if (points.length === 0) return "";
    return points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    const first = points[0];
    const last = points[points.length - 1];
    const baseY = padTop + plotH;
    return `${linePath} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;
  }, [points, linePath, plotH]);

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1] ?? null;

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    value: chartStats.yMax * ratio,
    y: padTop + plotH - ratio * plotH,
  }));

  const xTickIndices = useMemo(() => {
    if (points.length <= 1) return [0];
    const mid = Math.floor((points.length - 1) / 2);
    return Array.from(new Set([0, mid, points.length - 1]));
  }, [points.length]);

  return (
    <Card
      title="Tren Omzet Harian (WIB)"
      description="Berdasarkan pesanan dengan pembayaran lunas dan tidak dibatalkan."
    >
      <div className="space-y-4">
        {/* Baris Status Interaktif (Titik Aktif / Hover + Puncak Harian) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 px-3.5 py-2.5 text-xs">
          {activePoint ? (
            <div>
              <span className="text-gray-500">
                {hoveredIdx !== null ? "Tanggal dipilih: " : "Hari terakhir: "}
              </span>
              <span className="font-semibold text-gray-900">
                {formatWibShortDate(activePoint.date)}
              </span>
              <span className="mx-2 text-gray-300">|</span>
              <span className="font-bold text-gray-900">
                {formatAnalyticsMoney(activePoint.revenue)}
              </span>
              <span className="ml-1.5 text-gray-500">
                ({activePoint.orders_count} order)
              </span>
            </div>
          ) : (
            <span className="text-gray-500">Belum ada data grafik</span>
          )}

          {chartStats.peakPoint && (
            <div className="text-[11px] text-gray-600">
              Puncak:{" "}
              <span className="font-semibold text-emerald-700">
                {formatAnalyticsMoney(chartStats.peakRevenue)}
              </span>{" "}
              ({formatWibShortDate(chartStats.peakPoint.date)})
            </div>
          )}
        </div>

        {/* SVG Area Line Chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Grafik tren pendapatan harian"
            className="h-60 w-full min-w-[520px] select-none"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#111827" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#111827" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Garis Grid Horizontal & Label Sumbu Y */}
            {yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="#e5e7eb"
                  strokeDasharray={idx === 0 ? undefined : "4 4"}
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-gray-400 text-[10px] font-medium"
                >
                  {formatCompactIdr(tick.value)}
                </text>
              </g>
            ))}

            {/* Area Fill & Garis Tren */}
            {points.length > 1 && (
              <>
                <path d={areaPath} fill={`url(#${gradientId})`} />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#111827"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}

            {/* Garis Crosshair Vertikal saat Hover */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + plotH}
                stroke="#9ca3af"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            )}

            {/* Titik Data + Hit Area Interaktif */}
            {points.map((pt) => {
              const isSelected = activePoint?.idx === pt.idx;
              const hitWidth = Math.max(8, plotW / Math.max(1, points.length));

              return (
                <g key={pt.date}>
                  {(isSelected || points.length <= 14) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 4.5 : 2.8}
                      className={
                        isSelected
                          ? "fill-gray-900 stroke-white stroke-2"
                          : "fill-gray-700"
                      }
                    />
                  )}

                  <rect
                    x={pt.x - hitWidth / 2}
                    y={padTop}
                    width={hitWidth}
                    height={plotH}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(pt.idx)}
                  />
                </g>
              );
            })}

            {/* Label Tanggal Sumbu X */}
            {xTickIndices.map((idx) => {
              const pt = points[idx];
              if (!pt) return null;
              return (
                <text
                  key={pt.date}
                  x={pt.x}
                  y={height - 8}
                  textAnchor={
                    idx === 0
                      ? "start"
                      : idx === points.length - 1
                        ? "end"
                        : "middle"
                  }
                  className="fill-gray-500 text-[10px] font-medium"
                >
                  {formatWibShortDate(pt.date)}
                </text>
              );
            })}
          </svg>
        </div>
      </div>
    </Card>
  );
};