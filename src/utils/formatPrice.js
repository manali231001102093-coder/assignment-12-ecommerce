const USD_TO_INR = 84;

export function formatCurrency(amountUsd, currency = 'USD') {
  const num = Number(amountUsd) || 0;
  if (currency === 'INR') {
    const inr = Math.round(num * USD_TO_INR);
    return `₹${inr.toLocaleString('en-IN')}`;
  }
  return `$${num.toFixed(2)}`;
}
