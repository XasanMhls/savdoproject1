import dayjs from 'dayjs';
import { Product } from '../models/product.model.js';
import { Sale } from '../models/sale.model.js';
import { toPlain } from '../lib/serialize.js';

export async function dailyReport(req, res) {
  const start = dayjs(req.query.date || undefined).startOf('day');
  const end = start.endOf('day');

  const sales = await Sale.find({
    soldAt: {
      $gte: start.toDate(),
      $lte: end.toDate()
    }
  })
    .populate('productId')
    .sort({ soldAt: -1 });

  const normalizedSales = sales.map((sale) => ({
    ...toPlain(sale),
    productId: String(sale.productId?._id || sale.productId),
    product: toPlain(sale.productId)
  }));

  const summary = normalizedSales.reduce(
    (acc, sale) => {
      acc.totalRevenue += Number(sale.totalAmount);
      acc.totalProfit += Number(sale.profit);
      acc.transactions += 1;
      return acc;
    },
    { totalRevenue: 0, totalProfit: 0, transactions: 0 }
  );

  return res.status(200).json({
    period: start.format('YYYY-MM-DD'),
    summary,
    sales: normalizedSales
  });
}

export async function monthlyReport(req, res) {
  const month = req.query.month ? dayjs(req.query.month) : dayjs();
  const start = month.startOf('month');
  const end = month.endOf('month');

  const sales = await Sale.find({
    soldAt: {
      $gte: start.toDate(),
      $lte: end.toDate()
    }
  });

  const byDay = {};
  for (const sale of sales) {
    const key = dayjs(sale.soldAt).format('YYYY-MM-DD');
    if (!byDay[key]) {
      byDay[key] = { revenue: 0, profit: 0, transactions: 0 };
    }
    byDay[key].revenue += Number(sale.totalAmount);
    byDay[key].profit += Number(sale.profit);
    byDay[key].transactions += 1;
  }

  return res.status(200).json({
    period: start.format('YYYY-MM'),
    days: Object.entries(byDay).map(([date, values]) => ({ date, ...values }))
  });
}

export async function productReport(req, res) {
  const [products, sales] = await Promise.all([Product.find({}), Sale.find({})]);

  const rows = products.map((product) => {
    const pid = String(product._id);
    const productSales = sales.filter((sale) => String(sale.productId) === pid);
    const soldQty = productSales.reduce((sum, sale) => sum + sale.quantity, 0);
    const revenue = productSales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0);
    const profit = productSales.reduce((sum, sale) => sum + Number(sale.profit), 0);

    return {
      productId: pid,
      name: product.name,
      unit: product.unit,
      currentStock: product.stockQty,
      soldQty,
      revenue,
      profit
    };
  });

  return res.status(200).json(rows);
}
