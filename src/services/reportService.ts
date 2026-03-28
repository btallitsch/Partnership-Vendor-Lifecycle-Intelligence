import type { Vendor, QuarterlyReport } from '@/types';
import { getCurrentQuarter } from '@/utils/formatting';

export const generateQuarterlyReport = (vendors: Vendor[]): QuarterlyReport => {
  const now = new Date();
  const quarterLabel = getCurrentQuarter();
  const [q, yearStr] = quarterLabel.split(' ');

  const active = vendors.filter(v => v.status === 'Active' || v.status === 'At-Risk' || v.status === 'Renew');

  const sorted = [...active].sort((a, b) => b.scorecard.overallScore - a.scorecard.overallScore);
  const topPerformers = sorted.slice(0, 3).map(v => ({
    id: v.id, name: v.name, score: v.scorecard.overallScore,
  }));
  const atRiskVendors = vendors
    .filter(v => v.status === 'At-Risk' || v.scorecard.overallScore < 55)
    .map(v => ({ id: v.id, name: v.name, risk: v.scorecard.overallScore < 45 ? 'Critical' : 'High' }));

  const totalSpend = vendors.reduce((sum, v) => {
    const last3 = v.monthlySpend.slice(-3);
    return sum + last3.reduce((a, b) => a + b, 0);
  }, 0);

  const savingsIdentified = vendors.reduce((sum, v) => {
    return sum + (v.status === 'At-Risk' ? v.monthlySpend[v.monthlySpend.length - 1] * 0.15 : 0);
  }, 0);

  const contractsRenewed = vendors.filter(v => v.status === 'Active' && v.contract.autoRenew).length;
  const contractsEnded = vendors.filter(v => v.status === 'Ended').length;

  const allSlas = vendors.flatMap(v => v.slaMetrics);
  const compliantSlas = allSlas.filter(s => s.actual >= s.target);
  const avgSlaCompliance = allSlas.length > 0
    ? Math.round((compliantSlas.length / allSlas.length) * 100)
    : 100;

  const insights: string[] = [];
  if (atRiskVendors.length > 0)
    insights.push(`${atRiskVendors.length} vendor(s) are classified At-Risk this quarter, requiring immediate attention.`);
  if (avgSlaCompliance < 90)
    insights.push(`Overall SLA compliance is ${avgSlaCompliance}% — below the 90% benchmark. Review underperforming contracts.`);
  if (topPerformers.length > 0)
    insights.push(`${topPerformers[0].name} leads portfolio performance with a score of ${topPerformers[0].score}/100.`);
  insights.push(`Total Q${q.replace('Q','')} spend across ${active.length} active vendors: $${totalSpend.toLocaleString()}.`);
  if (savingsIdentified > 0)
    insights.push(`Potential savings identified through renegotiation: $${Math.round(savingsIdentified).toLocaleString()}/month.`);

  const recommendations: string[] = [];
  atRiskVendors.forEach(v => {
    recommendations.push(`Schedule executive business review with ${v.name} within 30 days.`);
  });
  vendors.filter(v => {
    const days = Math.ceil((new Date(v.contract.renewalDate).getTime() - now.getTime()) / 86400000);
    return days >= 0 && days <= 90;
  }).forEach(v => {
    recommendations.push(`Initiate renewal negotiations with ${v.name} — renewal window opens soon.`);
  });
  if (avgSlaCompliance < 95)
    recommendations.push('Audit SLA definitions across all contracts to ensure metrics are realistic and measurable.');
  recommendations.push('Consider consolidating vendors within the same category to improve negotiating leverage.');

  return {
    quarter: q,
    year: parseInt(yearStr),
    generatedAt: now.toISOString(),
    topPerformers,
    atRiskVendors,
    totalSpend,
    savingsIdentified: Math.round(savingsIdentified),
    contractsRenewed,
    contractsEnded,
    avgSlaCompliance,
    insights,
    recommendations,
  };
};
