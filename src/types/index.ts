export type VendorStatus = 'Negotiation' | 'Active' | 'At-Risk' | 'Renew' | 'Ended';
export type VendorCategory = 'Technology' | 'Manufacturing' | 'Agency' | 'Healthcare' | 'Logistics' | 'Consulting' | 'Other';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type AlertType = 'SLA' | 'Payment' | 'Contract' | 'Performance' | 'Renewal' | 'Compliance';

export interface SLAMetric {
  name: string;
  target: number;
  actual: number;
  unit: string;
}

export interface Contract {
  id: string;
  startDate: string;
  endDate: string;
  value: number;
  renewalDate: string;
  documentUrl?: string;
  autoRenew: boolean;
  terms: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  invoiceRef: string;
}

export interface Deliverable {
  id: string;
  title: string;
  dueDate: string;
  completedDate?: string;
  status: 'Pending' | 'In Progress' | 'Complete' | 'Overdue';
  description: string;
}

export interface Scorecard {
  performanceScore: number;
  costEfficiencyScore: number;
  riskScore: number;
  overallScore: number;
  lastUpdated: string;
  trend: 'Improving' | 'Stable' | 'Declining';
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  status: VendorStatus;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  website: string;
  contract: Contract;
  slaMetrics: SLAMetric[];
  payments: PaymentRecord[];
  deliverables: Deliverable[];
  scorecard: Scorecard;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  alternativeVendors: string[];
  monthlySpend: number[];
  roi: number;
}

export interface Alert {
  id: string;
  vendorId: string;
  vendorName: string;
  type: AlertType;
  severity: RiskLevel;
  title: string;
  message: string;
  recommendation: string;
  createdAt: string;
  dismissed: boolean;
  actionTaken: boolean;
}

export interface DashboardMetrics {
  totalVendors: number;
  activeVendors: number;
  atRiskVendors: number;
  totalContractValue: number;
  totalMonthlySpend: number;
  averageScore: number;
  pendingAlerts: number;
  renewalsThisQuarter: number;
  overduePayments: number;
  slaBreaches: number;
}

export interface QuarterlyReport {
  quarter: string;
  year: number;
  generatedAt: string;
  topPerformers: Array<{ id: string; name: string; score: number }>;
  atRiskVendors: Array<{ id: string; name: string; risk: string }>;
  totalSpend: number;
  savingsIdentified: number;
  contractsRenewed: number;
  contractsEnded: number;
  avgSlaCompliance: number;
  insights: string[];
  recommendations: string[];
}
