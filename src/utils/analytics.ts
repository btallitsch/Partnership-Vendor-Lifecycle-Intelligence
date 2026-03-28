import type { Vendor, Scorecard, DashboardMetrics, Alert } from '@/types';
import { daysUntil } from './formatting';

export const computeScorecard = (vendor: Vendor): Scorecard => {
  // Performance: based on SLA compliance + deliverable completion
  const slaScores = vendor.slaMetrics.map(s =>
    s.target > 0 ? Math.min(100, (s.actual / s.target) * 100) : 100
  );
  const slaAvg = slaScores.length > 0
    ? slaScores.reduce((a, b) => a + b, 0) / slaScores.length
    : 75;

  const completed = vendor.deliverables.filter(d => d.status === 'Complete').length;
  const overdue = vendor.deliverables.filter(d => d.status === 'Overdue').length;
  const total = vendor.deliverables.length || 1;
  const deliverableScore = Math.max(0, ((completed / total) * 100) - (overdue / total) * 20);

  const performanceScore = Math.round(slaAvg * 0.6 + deliverableScore * 0.4);

  // Cost efficiency: ROI based
  const costEfficiencyScore = Math.min(100, Math.max(0, 40 + vendor.roi * 0.5));

  // Risk: based on status, overdue payments, contract expiry
  const overduePayments = vendor.payments.filter(p => p.status === 'Overdue').length;
  const daysToExpiry = daysUntil(vendor.contract.endDate);
  const contractRisk = daysToExpiry < 30 ? 30 : daysToExpiry < 90 ? 15 : 0;
  const paymentRisk = overduePayments * 15;
  const statusRisk = vendor.status === 'At-Risk' ? 25 : vendor.status === 'Negotiation' ? 10 : 0;
  const riskScore = Math.max(0, 100 - contractRisk - paymentRisk - statusRisk);

  const overallScore = Math.round(performanceScore * 0.4 + costEfficiencyScore * 0.3 + riskScore * 0.3);

  const prev = vendor.scorecard?.overallScore ?? overallScore;
  const trend = overallScore > prev + 3 ? 'Improving' : overallScore < prev - 3 ? 'Declining' : 'Stable';

  return {
    performanceScore: Math.round(performanceScore),
    costEfficiencyScore: Math.round(costEfficiencyScore),
    riskScore: Math.round(riskScore),
    overallScore,
    lastUpdated: new Date().toISOString(),
    trend,
  };
};

export const computeDashboardMetrics = (vendors: Vendor[], alerts: Alert[]): DashboardMetrics => {
  const active = vendors.filter(v => v.status === 'Active');
  const atRisk = vendors.filter(v => v.status === 'At-Risk');
  const totalContractValue = vendors.reduce((sum, v) => sum + v.contract.value, 0);
  const totalMonthlySpend = vendors.reduce((sum, v) => {
    const monthly = v.monthlySpend;
    return sum + (monthly.length > 0 ? monthly[monthly.length - 1] : 0);
  }, 0);
  const scores = vendors.map(v => v.scorecard.overallScore);
  const averageScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const renewalsThisQuarter = vendors.filter(v => {
    const days = daysUntil(v.contract.renewalDate);
    return days >= 0 && days <= 90;
  }).length;

  const overduePayments = vendors.reduce(
    (sum, v) => sum + v.payments.filter(p => p.status === 'Overdue').length, 0
  );

  const slaBreaches = vendors.reduce(
    (sum, v) => sum + v.slaMetrics.filter(s => s.actual < s.target).length, 0
  );

  return {
    totalVendors: vendors.length,
    activeVendors: active.length,
    atRiskVendors: atRisk.length,
    totalContractValue,
    totalMonthlySpend,
    averageScore,
    pendingAlerts: alerts.filter(a => !a.dismissed && !a.actionTaken).length,
    renewalsThisQuarter,
    overduePayments,
    slaBreaches,
  };
};

export const forecastROI = (vendor: Vendor): number => {
  const contractMonths =
    (new Date(vendor.contract.endDate).getTime() - new Date(vendor.contract.startDate).getTime()) /
    (1000 * 60 * 60 * 24 * 30);
  const avgMonthly =
    vendor.monthlySpend.length > 0
      ? vendor.monthlySpend.reduce((a, b) => a + b, 0) / vendor.monthlySpend.length
      : vendor.contract.value / Math.max(1, contractMonths);
  const projectedCost = avgMonthly * 12;
  const estimatedValue = projectedCost * (1 + vendor.roi / 100);
  return Math.round(((estimatedValue - projectedCost) / projectedCost) * 100);
};

export const computeSpendTrend = (vendors: Vendor[]): Array<{ month: string; spend: number }> => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const monthIdx = (now.getMonth() - 5 + i + 12) % 12;
    const spend = vendors.reduce((sum, v) => {
      return sum + (v.monthlySpend[i] ?? 0);
    }, 0);
    return { month: months[monthIdx], spend };
  });
};
