'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, LayoutDashboard, Moon, Package, ReceiptText, Settings, Sun } from 'lucide-react';
import { authService } from '@/services';
import { usePreferences } from '@/components/providers/preferences-provider';
import { useToast } from '@/components/ui/toast-provider';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { locale, setLocale, theme, setTheme, t } = usePreferences();
  const nav = [
    { href: '/dashboard', label: t('navOverview'), icon: LayoutDashboard },
    { href: '/products', label: t('navProducts'), icon: Package },
    { href: '/sales', label: t('navSales'), icon: ReceiptText },
    { href: '/reports', label: t('navReports'), icon: BarChart3 },
    { href: '/settings', label: t('navSettings'), icon: Settings }
  ];

  const onLogout = async () => {
    try {
      await authService.logout();
      toast.info(t('logoutDone'));
      router.push('/login');
      router.refresh();
    } catch {
      toast.error(t('logoutFailed'));
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-24 pt-6 md:px-8">
      <header className="glass sticky top-4 z-20 mb-6 flex flex-col gap-4 rounded-2xl border border-white/60 px-4 py-3 shadow-soft md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">SAVDO</p>
          <h1 className="text-xl font-bold text-ink">{t('appTagline')}</h1>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 md:flex md:w-auto md:flex-wrap md:items-center">
          <select
            aria-label={t('language')}
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none"
          >
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="uz">UZ</option>
          </select>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span className="truncate">{theme === 'dark' ? t('light') : t('dark')}</span>
          </button>
          <button onClick={onLogout} className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900">
            {t('logout')}
          </button>
        </div>
      </header>

      <nav className="mb-6 hidden grid-cols-5 gap-2 rounded-2xl bg-white p-2 shadow-soft md:grid">
        {nav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                active ? 'bg-ink text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <main className="flex-1">{children}</main>

      <nav className="glass fixed bottom-4 left-1/2 z-30 grid w-[calc(100%-1rem)] max-w-xl -translate-x-1/2 grid-cols-5 rounded-2xl border border-white/50 p-2 shadow-soft md:hidden">
        {nav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center rounded-xl py-2 text-[11px] font-semibold transition ${
                active ? 'bg-ink text-white' : 'text-slate-500'
              }`}
            >
              <Icon className="mb-1 h-4 w-4" />
              <span className="max-w-full truncate px-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
