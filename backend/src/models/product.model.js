import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    buyPrice: { type: Number, required: true, min: 0 },
    sellPrice: { type: Number, required: true, min: 0 },
    stockQty: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
