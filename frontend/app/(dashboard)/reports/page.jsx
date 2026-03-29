'use client';

import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Card, StatCard } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { reportsService } from '@/services';
import { formatCurrency, parseApiError } from '@/utils/format';
import { useToast } from '@/components/ui/toast-provider';

export default function ReportsPage() {
  const toast = useToast();
  const { t } = usePreferences();
  const [dailyDate, setDailyDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [monthDate, setMonthDate] = useState(dayjs().format('YYYY-MM'));
  const [daily, setDaily] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [productRows, setProductRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    try {
      const [d, m, p] = await Promise.all([
        reportsService.daily(dailyDate),
        reportsService.monthly(monthDate),
        reportsService.products()
      ]);
      setDaily(d.data);
      setMonthly(m.data.days || []);
      setProductRows(p.data);
    } catch (error) {
      toast.error(parseApiError(error, t('failedLoadReports')));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const productSummary = useMemo(() => {
    return productRows.reduce(
      (acc, row) => {
        acc.revenue += Number(row.revenue || 0);
        acc.profit += Number(row.profit || 0);
        return acc;
      },
      { revenue: 0, profit: 0 }
    );
  }, [productRows]);

  return (
    <div className="space-y-5 animate-fade-up">
      <Card>
        <div className="grid gap-3 md:grid-cols-3">
          <Input label={t('dailyReportDate')} type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
          <Input label={t('monthlyReport')} type="month" value={monthDate} onChange={(e) => setMonthDate(e.target.value)} />
          <Button className="h-fit w-full self-end md:w-auto" onClick={loadReports}>
            {t('refreshReports')}
          </Button>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <StatCard label={t('dailyRevenue')} value={formatCurrency(daily?.summary?.totalRevenue)} tone="blue" />
            <StatCard label={t('dailyProfit')} value={formatCurrency(daily?.summary?.totalProfit)} tone="mint" />
            <StatCard label={t('totalProductProfit')} value={formatCurrency(productSummary.profit)} tone="ink" />
          </section>

          <Card>
            <h3 className="text-lg font-bold">{t('monthlyBreakdown')} ({monthDate})</h3>
            <div className="mt-3 space-y-3 md:hidden">
              {monthly.map((row) => (
                <div key={row.date} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-semibold text-ink">{row.date}</p>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-slate-500">{t('revenue')}</p>
                      <p className="font-semibold">{formatCurrency(row.revenue)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t('profit')}</p>
                      <p className="font-semibold">{formatCurrency(row.profit)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t('transactions')}</p>
                      <p className="font-semibold">{row.transactions}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="pb-2">{t('date')}</th>
                    <th className="pb-2">{t('revenue')}</th>
                    <th className="pb-2">{t('profit')}</th>
                    <th className="pb-2">{t('transactions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.map((row) => (
                    <tr key={row.date} className="border-b border-slate-100 last:border-0">
                      <td className="py-3">{row.date}</td>
                      <td>{formatCurrency(row.revenue)}</td>
                      <td>{formatCurrency(row.profit)}</td>
                      <td>{row.transactions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold">{t('productPerformance')}</h3>
            <div className="mt-3 space-y-3 md:hidden">
              {productRows.map((row) => (
                <div key={row.productId} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <p className="font-semibold text-ink">{row.name}</p>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-slate-500">{t('soldQty')}</p>
                      <p className="font-semibold">{row.soldQty} {row.unit}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t('stock')}</p>
                      <p className="font-semibold">{row.currentStock} {row.unit}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t('revenue')}</p>
                      <p className="font-semibold">{formatCurrency(row.revenue)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t('profit')}</p>
                      <p className="font-semibold">{formatCurrency(row.profit)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-slate-500">
                    <th className="pb-2">{t('product')}</th>
                    <th className="pb-2">{t('soldQty')}</th>
                    <th className="pb-2">{t('stock')}</th>
                    <th className="pb-2">{t('revenue')}</th>
                    <th className="pb-2">{t('profit')}</th>
                  </tr>
                </thead>
                <tbody>
                  {productRows.map((row) => (
                    <tr key={row.productId} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 font-semibold">{row.name}</td>
                      <td>{row.soldQty} {row.unit}</td>
                      <td>{row.currentStock} {row.unit}</td>
                      <td>{formatCurrency(row.revenue)}</td>
                      <td>{formatCurrency(row.profit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
