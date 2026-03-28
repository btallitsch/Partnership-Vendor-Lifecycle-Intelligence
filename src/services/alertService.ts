import { v4 as uuidv4 } from 'uuid';
import type { Alert, Vendor, RiskLevel, AlertType } from '@/types';
import { daysUntil } from '@/utils/formatting';

const STORAGE_KEY = 'pvli_alerts';

const makeAlert = (
  vendor: Vendor,
  type: AlertType,
  severity: RiskLevel,
  title: string,
  message: string,
  recommendation: string
): Alert => ({
  id: uuidv4(),
  vendorId: vendor.id,
  vendorName: vendor.name,
  type,
  severity,
  title,
  message,
  recommendation,
  createdAt: new Date().toISOString(),
  dismissed: false,
  actionTaken: false,
});

export const generateAlertsForVendor = (vendor: Vendor): Alert[] => {
  const alerts: Alert[] = [];

  // SLA breach alerts
  vendor.slaMetrics.forEach(sla => {
    if (sla.actual < sla.target) {
      const gap = ((sla.target - sla.actual) / sla.target) * 100;
      const severity: RiskLevel = gap > 20 ? 'Critical' : gap > 10 ? 'High' : 'Medium';
      alerts.push(makeAlert(
        vendor, 'SLA', severity,
        `SLA Breach: ${sla.name}`,
        `${vendor.name} is currently at ${sla.actual}${sla.unit} against a target of ${sla.target}${sla.unit} for "${sla.name}" — a ${gap.toFixed(1)}% gap.`,
        vendor.alternativeVendors.length > 0
          ? `Initiate performance improvement discussion. If unresolved within 30 days, escalate to alternatives: ${vendor.alternativeVendors.join(', ')}.`
          : 'Initiate a formal performance improvement plan and request root cause analysis within 5 business days.'
      ));
    }
  });

  // Contract renewal alerts
  const renewalDays = daysUntil(vendor.contract.renewalDate);
  if (renewalDays >= 0 && renewalDays <= 90) {
    const severity: RiskLevel = renewalDays <= 14 ? 'Critical' : renewalDays <= 30 ? 'High' : 'Medium';
    alerts.push(makeAlert(
      vendor, 'Renewal', severity,
      `Contract Renewal Due in ${renewalDays} Days`,
      `${vendor.name}'s contract renewal window opens in ${renewalDays} days (${vendor.contract.renewalDate}). Contract value: $${vendor.contract.value.toLocaleString()}.`,
      vendor.scorecard.overallScore >= 75
        ? `Vendor is performing well (score: ${vendor.scorecard.overallScore}/100). Recommend initiating renewal with standard terms or request volume discount.`
        : `Vendor performance is below threshold (score: ${vendor.scorecard.overallScore}/100). Consider renegotiating SLAs or evaluating alternatives before committing.`
    ));
  }

  // Contract expiry alerts
  const expiryDays = daysUntil(vendor.contract.endDate);
  if (expiryDays >= 0 && expiryDays <= 60) {
    alerts.push(makeAlert(
      vendor, 'Contract', expiryDays <= 30 ? 'Critical' : 'High',
      `Contract Expiring in ${expiryDays} Days`,
      `${vendor.name}'s contract expires on ${vendor.contract.endDate}. Auto-renew is ${vendor.contract.autoRenew ? 'enabled' : 'disabled'}.`,
      vendor.contract.autoRenew
        ? 'Auto-renew is active. Verify renewal terms align with current business needs.'
        : 'No auto-renew. Legal team must execute new contract or extension before expiry.'
    ));
  }

  // Overdue payment alerts
  const overduePayments = vendor.payments.filter(p => p.status === 'Overdue');
  if (overduePayments.length > 0) {
    alerts.push(makeAlert(
      vendor, 'Payment', overduePayments.length > 2 ? 'High' : 'Medium',
      `${overduePayments.length} Overdue Payment${overduePayments.length > 1 ? 's' : ''}`,
      `${vendor.name} has ${overduePayments.length} outstanding invoice(s): ${overduePayments.map(p => p.invoiceRef).join(', ')}.`,
      'Contact accounts payable to clear outstanding invoices. Risk of service disruption if unresolved past 60 days.'
    ));
  }

  // At-risk status predictive alert
  if (vendor.status === 'At-Risk' || vendor.scorecard.overallScore < 55) {
    alerts.push(makeAlert(
      vendor, 'Performance', vendor.scorecard.overallScore < 45 ? 'Critical' : 'High',
      `${vendor.name} Likely to Miss Deliverables`,
      `AI analysis indicates ${vendor.name} is at elevated risk based on declining performance score (${vendor.scorecard.overallScore}/100), overdue deliverables, and SLA trend.`,
      vendor.alternativeVendors.length > 0
        ? `Recommend scheduling executive review. Pre-qualify alternatives: ${vendor.alternativeVendors.join(', ')} for potential transition if performance doesn't improve within 45 days.`
        : 'Schedule executive business review immediately. Begin sourcing alternative vendors to reduce single-vendor risk.'
    ));
  }

  // Overdue deliverables
  const overdueDeliverables = vendor.deliverables.filter(d => d.status === 'Overdue');
  if (overdueDeliverables.length > 0) {
    alerts.push(makeAlert(
      vendor, 'Compliance', 'High',
      `${overdueDeliverables.length} Overdue Deliverable${overdueDeliverables.length > 1 ? 's' : ''}`,
      `The following deliverables are past due: ${overdueDeliverables.map(d => d.title).join('; ')}.`,
      'Issue formal notice of delay. Request revised timeline within 3 business days. Document for SLA reporting.'
    ));
  }

  return alerts;
};

export const alertService = {
  getAll: (): Alert[] => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Alert[]) : [];
  },

  regenerate: (vendors: Vendor[]): Alert[] => {
    const existing = alertService.getAll();
    const dismissed = existing.filter(a => a.dismissed || a.actionTaken);
    const fresh: Alert[] = [];
    vendors.forEach(v => {
      const vendorAlerts = generateAlertsForVendor(v);
      vendorAlerts.forEach(newAlert => {
        const alreadyDismissed = dismissed.some(
          d => d.vendorId === newAlert.vendorId && d.type === newAlert.type && d.title === newAlert.title
        );
        if (!alreadyDismissed) fresh.push(newAlert);
      });
    });
    const all = [...dismissed, ...fresh];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return all;
  },

  dismiss: (id: string): void => {
    const all = alertService.getAll().map(a => a.id === id ? { ...a, dismissed: true } : a);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },

  markActionTaken: (id: string): void => {
    const all = alertService.getAll().map(a => a.id === id ? { ...a, actionTaken: true } : a);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },
};
