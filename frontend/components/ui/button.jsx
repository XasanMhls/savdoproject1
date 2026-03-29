export function Button({ children, className = '', variant = 'primary', ...props }) {
  const styles =
    variant === 'ghost'
      ? 'bg-white text-ink border border-slate-200 hover:bg-slate-50'
      : variant === 'danger'
        ? 'bg-rose-500 text-white hover:bg-rose-600'
        : 'bg-ink text-white hover:bg-slate-900';

  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
