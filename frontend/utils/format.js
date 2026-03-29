export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

export function parseApiError(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback;
}
