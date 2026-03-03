export const formatAmount = (val: string | number): string => {
  const num = parseFloat(String(val));
  if (isNaN(num)) return '0.00 元';
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' 元';
};

export const formatAmountRaw = (val: string | number): string => {
  const num = parseFloat(String(val));
  return isNaN(num) ? '0.00' : num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const formatDiff = (val: string): { text: string; color: string } => {
  const num = parseFloat(val);
  if (isNaN(num) || num === 0) return { text: '✓', color: '#52c41a' };
  if (num > 0) return { text: `+${formatAmount(val)}`, color: '#fa8c16' };
  return { text: formatAmount(val), color: '#1677ff' };
};
