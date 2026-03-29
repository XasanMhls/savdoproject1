import dayjs from 'dayjs';
import { Sale } from '../models/sale.model.js';
import { Product } from '../models/product.model.js';

export async function getDashboardStats(req, res) {
  const todayStart = dayjs().startOf('day').toDate();
  const todayEnd = dayjs().endOf('day').toDate();

  const [salesAgg, todayAgg, productsCount] = await Promise.all([
    Sale.aggregate([{ $group: { _id: null, totalSales: { $sum: '$totalAmount' } } }]),
    Sale.aggregate([
      { $match: { soldAt: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, todayProfit: { $sum: '$profit' } } }
    ]),
    Product.countDocuments()
  ]);

  return res.status(200).json({
    totalSales: Number(salesAgg[0]?.totalSales || 0),
    todayProfit: Number(todayAgg[0]?.todayProfit || 0),
    productsCount
  });
}
