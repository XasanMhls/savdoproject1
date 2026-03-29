export function Input({ label, error, className = '', ...props }) {
  return (
    <label className="block space-y-2">
      {label && <span className="text-sm font-medium text-slate-600">{label}</span>}
      <input
        className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none transition focus:border-brand focus:ring-2 focus:ring-blue-100 ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-rose-500">{error}</span>}
    </label>
  );
}
