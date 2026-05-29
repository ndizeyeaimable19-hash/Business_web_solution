/**
 * Utility calculation functions
 */

export const calcTotalPrice = (quantity, unitPrice) =>
  (parseFloat(quantity) || 0) * (parseFloat(unitPrice) || 0);

export const calcRemainingQty = (available, sold) =>
  (parseInt(available) || 0) - (parseInt(sold) || 0);

export const formatCurrency = (amount, currency = 'RWF') =>
  `${currency} ${Number(amount || 0).toLocaleString('en-RW')}`;

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-RW', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('en-RW', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
