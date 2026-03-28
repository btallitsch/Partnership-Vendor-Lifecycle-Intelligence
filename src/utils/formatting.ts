export const formatCurrency = (value: number): string => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
};

export const formatCurrencyFull = (value: number): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatDateShort = (dateStr: string): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const daysUntil = (dateStr: string): number => {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

export const daysAgo = (dateStr: string): number => {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((now.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
};

export const getCurrentQuarter = (): string => {
  const now = new Date();
  const q = Math.floor(now.getMonth() / 3) + 1;
  return `Q${q} ${now.getFullYear()}`;
};

export const scoreToGrade = (score: number): string => {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

export const scoreToColor = (score: number): string => {
  if (score >= 80) return '#22c55e';
  if (score >= 65) return '#f59e0b';
  if (score >= 50) return '#ef4444';
  return '#7f1d1d';
};

export const riskToColor = (risk: string): string => {
  switch (risk) {
    case 'Low': return '#22c55e';
    case 'Medium': return '#f59e0b';
    case 'High': return '#ef4444';
    case 'Critical': return '#7f1d1d';
    default: return '#6b7280';
  }
};

export const statusToColor = (status: string): string => {
  switch (status) {
    case 'Active': return '#22c55e';
    case 'Negotiation': return '#3b82f6';
    case 'At-Risk': return '#ef4444';
    case 'Renew': return '#f59e0b';
    case 'Ended': return '#6b7280';
    default: return '#6b7280';
  }
};

export const truncate = (str: string, maxLen: number): string =>
  str.length > maxLen ? str.slice(0, maxLen) + '…' : str;
