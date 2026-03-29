import { Product } from '../models/product.model.js';
import { Sale } from '../models/sale.model.js';
import { toPlain } from '../lib/serialize.js';

function parseProductInput(body) {
  const buyPrice = Number(body.buyPrice);
  const sellPrice = Number(body.sellPrice);
  const stockQty = Number(body.stockQty);

  if (!body.name || Number.isNaN(buyPrice) || Number.isNaN(sellPrice) || Number.isNaN(stockQty) || !body.unit) {
    const err = new Error('Invalid product fields');
    err.statusCode = 400;
    throw err;
  }

  if (buyPrice < 0 || sellPrice < 0 || stockQty < 0) {
    const err = new Error('Prices and stock must be >= 0');
    err.statusCode = 400;
    throw err;
  }

  return {
    name: String(body.name).trim(),
    buyPrice,
    sellPrice,
    stockQty,
    unit: String(body.unit).trim()
  };
}

export async function getProducts(req, res) {
  const products = await Product.find({}).sort({ createdAt: -1 });
  return res.status(200).json(products.map((item) => toPlain(item)));
}

export async function createProduct(req, res) {
  const data = parseProductInput(req.body);
  const product = await Product.create(data);
  return res.status(201).json(toPlain(product));
}

export async function updateProduct(req, res) {
  const data = parseProductInput(req.body);

  const product = await Product.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.status(200).json(toPlain(product));
}

export async function deleteProduct(req, res) {
  const relatedSale = await Sale.findOne({ productId: req.params.id }).select('_id');
  if (relatedSale) {
    return res.status(409).json({ message: 'Cannot delete this record because related data exists' });
  }

  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.status(200).json({ message: 'Product deleted' });
}
