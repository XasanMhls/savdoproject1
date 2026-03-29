export function validateProduct(payload) {
  const errors = {};

  if (!payload.name?.trim()) errors.name = 'Name is required';
  if (Number(payload.buyPrice) < 0) errors.buyPrice = 'Buy price must be >= 0';
  if (Number(payload.sellPrice) < 0) errors.sellPrice = 'Sell price must be >= 0';
  if (Number(payload.stockQty) < 0) errors.stockQty = 'Stock must be >= 0';
  if (!payload.unit?.trim()) errors.unit = 'Unit is required';

  return errors;
}
