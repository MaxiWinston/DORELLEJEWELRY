export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-sm">
      <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">{label}</p>
      <p className="mt-2 font-serif text-3xl text-black">{value}</p>
      {hint && <p className="mt-1 text-xs text-walnut">{hint}</p>}
    </div>
  );
}
