export function Card({ className = '', children }) {
  return (
    <div className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-soft ${className}`}>{children}</div>
  );
}

export function StatCard({ label, value, hint, tone = 'blue' }) {
  const tones = {
    blue: 'from-blue-500 to-blue-600',
    mint: 'from-teal-500 to-cyan-600',
    ink: 'from-slate-800 to-slate-700'
  };

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute -right-14 -top-14 h-32 w-32 rounded-full bg-gradient-to-tr opacity-20 ${tones[tone]}`} />
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
}
