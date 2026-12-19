const TONE_MAP: Record<string, string> = {
  paid: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  delivered: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  success: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
  processing: "border-amber-700/30 bg-amber-50 text-amber-900",
  shipped: "border-sky-700/30 bg-sky-50 text-sky-900",
  pending: "border-clay/40 bg-linen text-espresso",
  cancelled: "border-red-700/30 bg-red-50 text-red-900",
  refunded: "border-red-700/30 bg-red-50 text-red-900",
  failed: "border-red-700/30 bg-red-50 text-red-900",
};

export function StatusBadge({ status }: { status: string }) {
  const tone =
    TONE_MAP[status.toLowerCase()] || "border-clay/40 bg-linen text-espresso";
  return (
    <span
      className={`inline-block border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${tone}`}
    >
      {status}
    </span>
  );
}
