import { useId } from "react";
import { Calendar } from "lucide-react";
import {
  formatWibShortDate,
  type AnalyticsPeriod,
  type LowStockThreshold,
} from "@/entities/analytics";
import { cn } from "@/shared/lib/cn";

const PERIOD_OPTIONS: Array<{ value: AnalyticsPeriod; label: string }> = [
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "90d", label: "90 Hari" },
];

const THRESHOLD_OPTIONS: Array<{ value: LowStockThreshold; label: string }> = [
  { value: 3, label: "<= 3 pcs" },
  { value: 5, label: "<= 5 pcs" },
  { value: 10, label: "<= 10 pcs" },
];

export interface AnalyticsToolbarProps {
  period: AnalyticsPeriod;
  threshold: LowStockThreshold;
  range?: { from: string; to: string; timezone: string };
  onChangePeriod: (period: AnalyticsPeriod) => void;
  onChangeThreshold: (threshold: LowStockThreshold) => void;
}

export const AnalyticsToolbar = ({
  period,
  threshold,
  range,
  onChangePeriod,
  onChangeThreshold,
}: AnalyticsToolbarProps) => {
  const thresholdSelectId = useId();

  return (
    <div className="flex flex-col justify-between gap-3 p-4 bg-white border border-gray-200 rounded-xl sm:flex-row sm:items-center">
      {/* Kiri: Segmented Control Rentang Hari + Keterangan Periode WIB */}
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Pilih rentang waktu analitik"
          className="inline-flex p-1 bg-gray-100 rounded-lg"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const isActive = period === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChangePeriod(opt.value)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  isActive
                    ? "bg-gray-900 text-white shadow-2xs"
                    : "text-gray-600 hover:text-gray-900",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {range && (
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <Calendar className="size-3.5 text-gray-400" aria-hidden="true" />
            <span>
              {formatWibShortDate(range.from)} – {formatWibShortDate(range.to)}{" "}
              (WIB)
            </span>
          </span>
        )}
      </div>

      {/* Kanan: Pengaturan Batas Alert Stok Menipis */}
      <div className="flex items-center gap-2">
        <label
          htmlFor={thresholdSelectId}
          className="text-xs font-medium text-gray-600"
        >
          Batas Stok Menipis:
        </label>
        <select
          id={thresholdSelectId}
          value={threshold}
          onChange={(e) =>
            onChangeThreshold(Number(e.target.value) as LowStockThreshold)
          }
          className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-800 focus:border-gray-900 focus:outline-none"
        >
          {THRESHOLD_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};