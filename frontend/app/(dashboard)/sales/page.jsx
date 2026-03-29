'use client';

import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { productService, salesService } from '@/services';
import { formatCurrency, parseApiError } from '@/utils/format';
import { useToast } from '@/components/ui/toast-provider';

export default function SalesPage() {
  const toast = useToast();
  const { t } = usePreferences();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({
    from: dayjs().startOf('month').format('YYYY-MM-DD'),
    to: dayjs().format('YYYY-MM-DD')
  });

  const [form, setForm] = useState({
    productId: '',
    quantity: 1,
    soldAt: dayjs().format('YYYY-MM-DDTHH:mm')
  });

  const selectedProduct = useMemo(
    () => products.find((item) => item.id === form.productId),
    [form.productId, products]
  );

  const projected = useMemo(() => {
    if (!selectedProduct) return { total: 0, profit: 0 };
    const quantity = Number(form.quantity || 0);
    const total = Number(selectedProduct.sellPrice) * quantity;
    const profit = (Number(selectedProduct.sellPrice) - Number(selectedProduct.buyPrice)) * quantity;
    return { total, profit };
  }, [selectedProduct, form.quantity]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, saleRes] = await Promise.all([
        productService.list(),
        salesService.list({ from: filters.from, to: filters.to })
      ]);

      setProducts(prodRes.data);
      setSales(saleRes.data);
    } catch (error) {
      toast.error(parseApiError(error, t('failedLoadSales')));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilter = async () => {
    try {
      const res = await salesService.list({ from: filters.from, to: filters.to });
      setSales(res.data);
    } catch (error) {
      toast.error(parseApiError(error, t('failedFilterSales')));
    }
  };

  const addSale = async (e) => {
    e.preventDefault();
    if (!form.productId || Number(form.quantity) <= 0) {
      toast.error(t('productQtyRequired'));
      return;
    }

    const product = products.find((item) => item.id === form.productId);
    if (!product || product.stockQty < Number(form.quantity)) {
      toast.error(t('insufficientStock'));
      return;
    }

    const prevProducts = [...products];
    const prevSales = [...sales];

    const tempSale = {
      id: `temp-${Date.now()}`,
      product,
      quantity: Number(form.quantity),
      totalAmount: projected.total,
      profit: projected.profit,
      soldAt: form.soldAt
    };

    setSaving(true);
    setProducts((p) =>
      p.map((item) =>
        item.id === form.productId ? { ...item, stockQty: item.stockQty - Number(form.quantity) } : item
      )
    );
    setSales((p) => [tempSale, ...p]);

    try {
      const res = await salesService.create({
        productId: form.productId,
        quantity: Number(form.quantity),
        soldAt: form.soldAt
      });

      setSales((p) => [res.data.sale, ...p.filter((item) => item.id !== tempSale.id)]);
      setProducts((p) =>
        p.map((item) => (item.id === res.data.updatedProduct.id ? res.data.updatedProduct : item))
      );
      setForm((prev) => ({ ...prev, quantity: 1 }));
      toast.success(t('saleAdded'));
    } catch (error) {
      setProducts(prevProducts);
      setSales(prevSales);
      toast.error(parseApiError(error, t('saleCreateFailed')));
    } finally {
      setSaving(false);
    }
  };

  const deleteSale = async (sale) => {
    const prevProducts = [...products];
    const prevSales = [...sales];

    setSales((p) => p.filter((item) => item.id !== sale.id));
    setProducts((p) =>
      p.map((item) =>
        item.id === sale.productId ? { ...item, stockQty: item.stockQty + sale.quantity } : item
      )
    );

    try {
      await salesService.remove(sale.id);
      toast.success(t('saleRemoved'));
    } catch (error) {
      setProducts(prevProducts);
      setSales(prevSales);
      toast.error(parseApiError(error, t('deleteFailed')));
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <Card>
        <h2 className="text-lg font-bold">{t('addSale')}</h2>
        <form onSubmit={addSale} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-600">{t('product')}</span>
            <select
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2"
              value={form.productId}
              onChange={(e) => setForm((prev) => ({ ...prev, productId: e.target.value }))}
            >
              <option value="">{t('selectProduct')}</option>
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.stockQty} {item.unit})
                </option>
              ))}
            </select>
          </label>

          <Input
            label={t('quantity')}
            type="number"
            min="1"
            value={form.quantity}
            onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
          />

          <Input
            label={t('soldAt')}
            type="datetime-local"
            value={form.soldAt}
            onChange={(e) => setForm((prev) => ({ ...prev, soldAt: e.target.value }))}
          />

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">{t('projectedTotal')}</p>
            <p className="text-lg font-bold">{formatCurrency(projected.total)}</p>
            <p className="mt-1 text-xs text-emerald-600">{t('profit')}: {formatCurrency(projected.profit)}</p>
          </div>

          <Button disabled={saving} className="w-full md:col-span-2 md:w-fit">
            {saving ? t('saving') : t('addSale')}
          </Button>
        </form>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 className="text-lg font-bold">{t('salesHistory')}</h2>
          <div className="grid gap-2 sm:grid-cols-3">
            <Input
              label={t('from')}
              type="date"
              value={filters.from}
              onChange={(e) => setFilters((prev) => ({ ...prev, from: e.target.value }))}
            />
            <Input
              label={t('to')}
              type="date"
              value={filters.to}
              onChange={(e) => setFilters((prev) => ({ ...prev, to: e.target.value }))}
            />
            <Button className="h-fit w-full sm:w-auto" onClick={applyFilter}>
              {t('filter')}
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <>
          <div className="mt-4 space-y-3 md:hidden">
            {sales.map((sale) => (
              <div key={sale.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{sale.product?.name || t('product')}</p>
                    <p className="text-sm text-slate-500">{dayjs(sale.soldAt).format('DD MMM YYYY HH:mm')}</p>
                  </div>
                  <Button variant="danger" className="px-3 py-2" onClick={() => deleteSale(sale)}>
                    {t('delete')}
                  </Button>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">{t('quantity')}</p>
                    <p className="font-semibold">{sale.quantity}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{t('total')}</p>
                    <p className="font-semibold">{formatCurrency(sale.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{t('profit')}</p>
                    <p className="font-semibold">{formatCurrency(sale.profit)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="pb-2">{t('date')}</th>
                  <th className="pb-2">{t('product')}</th>
                  <th className="pb-2">{t('quantity')}</th>
                  <th className="pb-2">{t('total')}</th>
                  <th className="pb-2">{t('profit')}</th>
                  <th className="pb-2">{t('action')}</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3">{dayjs(sale.soldAt).format('DD MMM YYYY HH:mm')}</td>
                    <td>{sale.product?.name || t('product')}</td>
                    <td>{sale.quantity}</td>
                    <td>{formatCurrency(sale.totalAmount)}</td>
                    <td>{formatCurrency(sale.profit)}</td>
                    <td>
                      <Button variant="danger" className="px-3 py-1" onClick={() => deleteSale(sale)}>
                        {t('delete')}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>
    </div>
  );
}
