const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export const formatAnalyticsMoney = (amount: string | number): string => {
  const num = typeof amount === "string" ? Number(amount) : amount;
  return Number.isFinite(num) ? idrFormatter.format(num) : "Rp 0";
};

export const formatCompactIdr = (value: number): string => {
  if (!Number.isFinite(value) || value === 0) return "Rp 0";
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt`;
  }
  if (value >= 1_000) {
    return `Rp ${Math.round(value / 1_000)}rb`;
  }
  return idrFormatter.format(value);
};

export const formatWibShortDate = (yyyyMmDd: string): string => {
  const parsed = new Date(`${yyyyMmDd}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return yyyyMmDd;
  return shortDateFormatter.format(parsed);
};