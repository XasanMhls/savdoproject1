'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, PackagePlus, PlusCircle, Wallet } from 'lucide-react';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Card, StatCard } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardService } from '@/services';
import { formatCurrency, parseApiError } from '@/utils/format';
import { getCache, setCache } from '@/utils/storage';
import { useToast } from '@/components/ui/toast-provider';

export default function DashboardPage() {
  const toast = useToast();
  const { t } = usePreferences();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const res = await dashboardService.stats();
        if (mounted) {
          setStats(res.data);
          setCache('dashboard_stats', res.data);
        }
      } catch (error) {
        const cached = getCache('dashboard_stats');
        if (cached && mounted) {
          setStats(cached);
          toast.info(t('usingCachedDashboard'));
        } else {
          toast.error(parseApiError(error, t('failedLoadStats')));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [t, toast]);

  return (
    <div className="space-y-6 animate-fade-up">
      <section className="grid gap-4 md:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </>
        ) : (
          <>
            <StatCard label={t('totalSales')} value={formatCurrency(stats?.totalSales)} tone="blue" />
            <StatCard label={t('todayProfit')} value={formatCurrency(stats?.todayProfit)} tone="mint" />
            <StatCard label={t('productsCount')} value={stats?.productsCount || 0} tone="ink" />
          </>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <QuickAction href="/sales" icon={PlusCircle} title={t('recordSale')} subtitle={t('createTransaction')} />
        <QuickAction href="/products" icon={PackagePlus} title={t('addProduct')} subtitle={t('updateInventoryFast')} />
        <QuickAction href="/reports" icon={Wallet} title={t('viewReports')} subtitle={t('trackPerformance')} />
      </section>
    </div>
  );
}

function QuickAction({ href, icon: Icon, title, subtitle }) {
  return (
    <Link href={href}>
      <Card className="group h-full transition hover:-translate-y-0.5 hover:shadow-xl">
        <div className="flex items-center justify-between">
          <div className="rounded-xl bg-slate-100 p-2 text-ink transition group-hover:bg-blue-100 group-hover:text-brand">
            <Icon className="h-5 w-5" />
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </Card>
    </Link>
  );
}
