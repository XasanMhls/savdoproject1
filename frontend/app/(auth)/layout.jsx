'use client';

import { Moon, Sun } from 'lucide-react';
import { usePreferences } from '@/components/providers/preferences-provider';

export default function AuthLayout({ children }) {
  const { locale, setLocale, theme, setTheme, t } = usePreferences();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md animate-fade-up rounded-2xl border border-white/50 bg-white/90 p-6 shadow-soft backdrop-blur">
        <div className="mb-6 flex items-center justify-between">
          <select
            aria-label={t('language')}
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none"
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="uz">UZ</option>
          </select>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {theme === 'dark' ? t('light') : t('dark')}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
