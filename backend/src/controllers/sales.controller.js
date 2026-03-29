import dayjs from 'dayjs';
import { Product } from '../models/product.model.js';
import { Sale } from '../models/sale.model.js';
import { toPlain } from '../lib/serialize.js';

function toDate(value, fallback) {
  if (!value) return fallback;
  const d = dayjs(value);
  return d.isValid() ? d.toDate() : fallback;
}

export async function getSales(req, res) {
  const from = toDate(req.query.from, dayjs().startOf('month').toDate());
  const to = toDate(req.query.to, dayjs().endOf('day').toDate());

  const sales = await Sale.find({
    soldAt: {
      $gte: from,
      $lte: to
    }
  })
    .populate('productId')
    .sort({ soldAt: -1 });

  const rows = sales.map((sale) => {
    const plainSale = toPlain(sale);
    return {
      ...plainSale,
      productId: String(sale.productId?._id || sale.productId),
      product: toPlain(sale.productId)
    };
  });

  return res.status(200).json(rows);
}

export async function createSale(req, res) {
  const productId = req.body.productId;
  const quantity = Number(req.body.quantity);
  const soldAt = toDate(req.body.soldAt, new Date());

  if (!productId || Number.isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Invalid sale payload' });
  }

  const productBefore = await Product.findOneAndUpdate(
    {
      _id: productId,
      stockQty: { $gte: quantity }
    },
    {
      $inc: { stockQty: -quantity }
    },
    { new: false }
  );

  if (!productBefore) {
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(400).json({ message: 'Not enough stock' });
  }

  const unitPrice = Number(productBefore.sellPrice);
  const buyPrice = Number(productBefore.buyPrice);
  const totalAmount = unitPrice * quantity;
  const profit = (unitPrice - buyPrice) * quantity;

  const sale = await Sale.create({
    userId: req.user.userId,
    productId,
    quantity,
    unitPrice,
    totalAmount,
    profit,
    soldAt
  });

  const updatedProduct = await Product.findById(productId);

  const saleWithProduct = {
    ...toPlain(sale),
    productId: toPlain(productBefore).id,
    product: toPlain(productBefore)
  };

  return res.status(201).json({
    sale: saleWithProduct,
    updatedProduct: toPlain(updatedProduct)
  });
}

export async function deleteSale(req, res) {
  const sale = await Sale.findById(req.params.id);

  if (!sale) {
    return res.status(404).json({ message: 'Sale not found' });
  }

  await Product.findByIdAndUpdate(sale.productId, {
    $inc: { stockQty: sale.quantity }
  });

  await Sale.findByIdAndDelete(sale._id);

  return res.status(200).json({ message: 'Sale deleted' });
}
