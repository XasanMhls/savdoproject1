'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePreferences } from '@/components/providers/preferences-provider';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { productService } from '@/services';
import { formatCurrency, parseApiError } from '@/utils/format';
import { getCache, setCache } from '@/utils/storage';
import { validateProduct } from '@/utils/validators';
import { useToast } from '@/components/ui/toast-provider';

const emptyForm = {
  name: '',
  buyPrice: '',
  sellPrice: '',
  stockQty: '',
  unit: ''
};

export default function ProductsPage() {
  const toast = useToast();
  const { t } = usePreferences();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      try {
        const res = await productService.list();
        if (mounted) {
          setProducts(res.data);
          setCache('products_list', res.data);
        }
      } catch (error) {
        const cached = getCache('products_list', 60 * 60 * 1000);
        if (cached && mounted) {
          setProducts(cached);
          toast.info(t('usingCachedProducts'));
        } else {
          toast.error(parseApiError(error, t('failedLoadProducts')));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      mounted = false;
    };
  }, [t, toast]);

  const submitLabel = useMemo(() => (editingId ? t('updateProduct') : t('createProduct')), [editingId, t]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      buyPrice: Number(form.buyPrice),
      sellPrice: Number(form.sellPrice),
      stockQty: Number(form.stockQty)
    };

    const nextErrors = validateProduct(payload);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    const prev = products;

    try {
      setSaving(true);

      if (editingId) {
        const optimistic = products.map((p) => (p.id === editingId ? { ...p, ...payload } : p));
        setProducts(optimistic);

        const res = await productService.update(editingId, payload);
        const updated = products.map((p) => (p.id === editingId ? res.data : p));
        setProducts(updated);
        setCache('products_list', updated);
        toast.success(t('productUpdated'));
      } else {
        const tempId = `temp-${Date.now()}`;
        const optimistic = [{ id: tempId, ...payload }, ...products];
        setProducts(optimistic);

        const res = await productService.create(payload);
        const created = [res.data, ...products];
        setProducts(created);
        setCache('products_list', created);
        toast.success(t('productCreated'));
      }

      setForm(emptyForm);
      setEditingId(null);
      setErrors({});
    } catch (error) {
      setProducts(prev);
      toast.error(parseApiError(error, t('failedSaveProduct')));
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      buyPrice: String(product.buyPrice),
      sellPrice: String(product.sellPrice),
      stockQty: String(product.stockQty),
      unit: product.unit
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (id) => {
    const previous = products;
    const optimistic = products.filter((item) => item.id !== id);
    setProducts(optimistic);

    try {
      await productService.remove(id);
      setCache('products_list', optimistic);
      toast.success(t('productDeleted'));
    } catch (error) {
      setProducts(previous);
      toast.error(parseApiError(error, t('deleteFailed')));
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <Card>
        <h2 className="text-lg font-bold text-ink">{editingId ? t('editProduct') : t('newProduct')}</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={onSubmit}>
          <Input
            label={t('name')}
            value={form.name}
            error={errors.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            label={t('unit')}
            placeholder="pcs, kg, box"
            value={form.unit}
            error={errors.unit}
            onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
          />
          <Input
            label={t('buyPrice')}
            type="number"
            min="0"
            value={form.buyPrice}
            error={errors.buyPrice}
            onChange={(e) => setForm((p) => ({ ...p, buyPrice: e.target.value }))}
          />
          <Input
            label={t('sellPrice')}
            type="number"
            min="0"
            value={form.sellPrice}
            error={errors.sellPrice}
            onChange={(e) => setForm((p) => ({ ...p, sellPrice: e.target.value }))}
          />
          <Input
            label={t('stockQuantity')}
            type="number"
            min="0"
            value={form.stockQty}
            error={errors.stockQty}
            onChange={(e) => setForm((p) => ({ ...p, stockQty: e.target.value }))}
          />

          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-end">
            <Button disabled={saving} className="w-full sm:w-auto">{saving ? t('saving') : submitLabel}</Button>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                className="w-full sm:w-auto"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setErrors({});
                }}
              >
                {t('cancel')}
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">{t('inventory')}</h2>
          <span className="text-sm text-slate-500">{products.length} {t('productsLabel')}</span>
        </div>

        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <>
          <div className="space-y-3 md:hidden">
            {products.map((product) => (
              <div key={product.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{product.name}</p>
                    <p className="text-sm text-slate-500">{product.stockQty} {product.unit}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="rounded-lg bg-white p-2 text-slate-600" onClick={() => onEdit(product)}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" className="rounded-lg bg-rose-50 p-2 text-rose-600" onClick={() => onDelete(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">{t('buy')}</p>
                    <p className="font-semibold">{formatCurrency(product.buyPrice)}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{t('sell')}</p>
                    <p className="font-semibold">{formatCurrency(product.sellPrice)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="pb-2">{t('name')}</th>
                  <th className="pb-2">{t('buy')}</th>
                  <th className="pb-2">{t('sell')}</th>
                  <th className="pb-2">{t('stock')}</th>
                  <th className="pb-2">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 font-semibold text-ink">{product.name}</td>
                    <td>{formatCurrency(product.buyPrice)}</td>
                    <td>{formatCurrency(product.sellPrice)}</td>
                    <td>{product.stockQty} {product.unit}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="rounded-lg bg-slate-100 p-2 text-slate-600" onClick={() => onEdit(product)}>
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button className="rounded-lg bg-rose-50 p-2 text-rose-600" onClick={() => onDelete(product.id)}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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
