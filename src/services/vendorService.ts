import { v4 as uuidv4 } from 'uuid';
import type { Vendor, VendorStatus, VendorCategory } from '@/types';
import { computeScorecard } from '@/utils/analytics';

const STORAGE_KEY = 'pvli_vendors';

const makeVendor = (overrides: Partial<Vendor>): Vendor => {
  const base: Vendor = {
    id: uuidv4(),
    name: '',
    category: 'Technology',
    status: 'Active',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    website: '',
    contract: {
      id: uuidv4(),
      startDate: '2024-01-01',
      endDate: '2025-12-31',
      value: 0,
      renewalDate: '2025-11-30',
      autoRenew: false,
      terms: '30-day net',
      documentUrl: '',
    },
    slaMetrics: [],
    payments: [],
    deliverables: [],
    scorecard: {
      performanceScore: 75,
      costEfficiencyScore: 70,
      riskScore: 80,
      overallScore: 75,
      lastUpdated: new Date().toISOString(),
      trend: 'Stable',
    },
    tags: [],
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    alternativeVendors: [],
    monthlySpend: [8000, 8200, 7900, 8500, 8100, 8300],
    roi: 42,
    ...overrides,
  };
  base.scorecard = computeScorecard(base);
  return base;
};

const SEED_VENDORS: Vendor[] = [
  makeVendor({
    id: 'v1',
    name: 'Cloudify Solutions',
    category: 'Technology',
    status: 'Active',
    contactName: 'Sarah Chen',
    contactEmail: 'schen@cloudify.io',
    contactPhone: '+1 415-555-0101',
    website: 'cloudify.io',
    tags: ['Cloud', 'Infrastructure', 'SaaS'],
    notes: 'Primary cloud infrastructure provider. Excellent support response.',
    roi: 68,
    monthlySpend: [22000, 22500, 21800, 23200, 22900, 24100],
    contract: {
      id: 'c1',
      startDate: '2024-01-01',
      endDate: '2025-12-31',
      value: 290000,
      renewalDate: '2025-11-01',
      autoRenew: true,
      terms: 'Net 30',
      documentUrl: 'https://example.com/contracts/cloudify.pdf',
    },
    slaMetrics: [
      { name: 'Uptime', target: 99.9, actual: 99.95, unit: '%' },
      { name: 'Response Time', target: 200, actual: 182, unit: 'ms' },
      { name: 'Support Response', target: 4, actual: 2.1, unit: 'hrs' },
    ],
    deliverables: [
      { id: uuidv4(), title: 'Q1 Infrastructure Audit', dueDate: '2025-03-31', completedDate: '2025-03-28', status: 'Complete', description: 'Full audit of cloud resources' },
      { id: uuidv4(), title: 'Security Hardening Report', dueDate: '2025-06-30', status: 'In Progress', description: 'Annual security posture review' },
    ],
    payments: [
      { id: uuidv4(), date: '2025-01-05', amount: 22000, status: 'Paid', invoiceRef: 'CF-2025-001' },
      { id: uuidv4(), date: '2025-02-05', amount: 22500, status: 'Paid', invoiceRef: 'CF-2025-002' },
      { id: uuidv4(), date: '2025-03-05', amount: 24100, status: 'Pending', invoiceRef: 'CF-2025-003' },
    ],
    alternativeVendors: ['AWS Direct', 'Azure Enterprise'],
  }),
  makeVendor({
    id: 'v2',
    name: 'Apex Manufacturing Co.',
    category: 'Manufacturing',
    status: 'At-Risk',
    contactName: 'Marcus Webb',
    contactEmail: 'mwebb@apexmfg.com',
    contactPhone: '+1 312-555-0202',
    website: 'apexmfg.com',
    tags: ['Hardware', 'OEM', 'Supply Chain'],
    notes: 'Delivery delays in Q4. Currently under performance review.',
    roi: 31,
    monthlySpend: [45000, 44200, 46800, 41000, 38500, 39200],
    contract: {
      id: 'c2',
      startDate: '2023-07-01',
      endDate: '2025-06-30',
      value: 520000,
      renewalDate: '2025-04-01',
      autoRenew: false,
      terms: 'Net 45',
      documentUrl: '',
    },
    slaMetrics: [
      { name: 'On-Time Delivery', target: 95, actual: 78, unit: '%' },
      { name: 'Defect Rate', target: 2, actual: 4.1, unit: '%' },
      { name: 'Lead Time', target: 14, actual: 19, unit: 'days' },
    ],
    deliverables: [
      { id: uuidv4(), title: 'Q2 Component Batch Delivery', dueDate: '2025-04-15', status: 'Pending', description: '5,000 unit batch order' },
      { id: uuidv4(), title: 'Quality Improvement Plan', dueDate: '2025-03-15', status: 'Overdue', description: 'Corrective action for defect rate' },
    ],
    payments: [
      { id: uuidv4(), date: '2025-01-20', amount: 45000, status: 'Paid', invoiceRef: 'APX-2025-01' },
      { id: uuidv4(), date: '2025-02-20', amount: 44200, status: 'Overdue', invoiceRef: 'APX-2025-02' },
    ],
    alternativeVendors: ['PrecisionParts Inc.', 'GlobalMfg Ltd'],
  }),
  makeVendor({
    id: 'v3',
    name: 'BrandForge Agency',
    category: 'Agency',
    status: 'Active',
    contactName: 'Priya Nair',
    contactEmail: 'priya@brandforge.co',
    contactPhone: '+1 212-555-0303',
    website: 'brandforge.co',
    tags: ['Marketing', 'Branding', 'Creative'],
    notes: 'Excellent creative output. Strong ROI on demand gen campaigns.',
    roi: 85,
    monthlySpend: [12000, 12000, 14000, 12000, 13500, 13500],
    contract: {
      id: 'c3',
      startDate: '2024-06-01',
      endDate: '2026-05-31',
      value: 168000,
      renewalDate: '2026-03-01',
      autoRenew: true,
      terms: 'Net 15',
      documentUrl: '',
    },
    slaMetrics: [
      { name: 'Campaign Delivery', target: 100, actual: 100, unit: '%' },
      { name: 'Revision Turnaround', target: 48, actual: 36, unit: 'hrs' },
      { name: 'Reporting Accuracy', target: 98, actual: 97.5, unit: '%' },
    ],
    deliverables: [
      { id: uuidv4(), title: 'Q2 Brand Campaign', dueDate: '2025-04-30', status: 'In Progress', description: 'Full-funnel campaign for product launch' },
      { id: uuidv4(), title: 'Annual Brand Audit', dueDate: '2025-06-30', status: 'Pending', description: 'Brand positioning and asset audit' },
    ],
    payments: [
      { id: uuidv4(), date: '2025-01-01', amount: 12000, status: 'Paid', invoiceRef: 'BF-2025-01' },
      { id: uuidv4(), date: '2025-02-01', amount: 12000, status: 'Paid', invoiceRef: 'BF-2025-02' },
      { id: uuidv4(), date: '2025-03-01', amount: 13500, status: 'Paid', invoiceRef: 'BF-2025-03' },
    ],
    alternativeVendors: [],
  }),
  makeVendor({
    id: 'v4',
    name: 'MedSupply Direct',
    category: 'Healthcare',
    status: 'Renew',
    contactName: 'James Okafor',
    contactEmail: 'jokafor@medsupply.com',
    contactPhone: '+1 617-555-0404',
    website: 'medsupply.com',
    tags: ['Medical', 'Compliance', 'PPE'],
    notes: 'Contract expiring. Evaluate pricing against competitors before renewal.',
    roi: 55,
    monthlySpend: [18500, 19000, 17800, 20200, 19600, 19800],
    contract: {
      id: 'c4',
      startDate: '2023-04-01',
      endDate: '2025-03-31',
      value: 240000,
      renewalDate: '2025-02-15',
      autoRenew: false,
      terms: 'Net 30',
      documentUrl: '',
    },
    slaMetrics: [
      { name: 'Fill Rate', target: 98, actual: 96.2, unit: '%' },
      { name: 'Compliance Score', target: 100, actual: 99.1, unit: '%' },
      { name: 'Delivery Accuracy', target: 99, actual: 98.7, unit: '%' },
    ],
    deliverables: [
      { id: uuidv4(), title: 'Annual Compliance Certification', dueDate: '2025-03-15', status: 'In Progress', description: 'FDA compliance documentation' },
    ],
    payments: [
      { id: uuidv4(), date: '2025-01-15', amount: 19800, status: 'Paid', invoiceRef: 'MS-2025-001' },
      { id: uuidv4(), date: '2025-02-15', amount: 19600, status: 'Paid', invoiceRef: 'MS-2025-002' },
    ],
    alternativeVendors: ['HealthPro Supply', 'ClinicalSource'],
  }),
  makeVendor({
    id: 'v5',
    name: 'SwiftLog Freight',
    category: 'Logistics',
    status: 'Negotiation',
    contactName: 'Dana Torres',
    contactEmail: 'dtorres@swiftlog.com',
    contactPhone: '+1 214-555-0505',
    website: 'swiftlog.com',
    tags: ['Freight', 'Last Mile', 'International'],
    notes: 'Currently in contract renegotiation for better rates on international routes.',
    roi: 44,
    monthlySpend: [31000, 29500, 32100, 28900, 30200, 31500],
    contract: {
      id: 'c5',
      startDate: '2025-04-01',
      endDate: '2026-03-31',
      value: 380000,
      renewalDate: '2026-01-15',
      autoRenew: false,
      terms: 'Net 30',
      documentUrl: '',
    },
    slaMetrics: [
      { name: 'On-Time Delivery', target: 97, actual: 94.3, unit: '%' },
      { name: 'Damage Rate', target: 0.5, actual: 0.8, unit: '%' },
    ],
    deliverables: [
      { id: uuidv4(), title: 'Route Optimization Proposal', dueDate: '2025-04-01', status: 'Pending', description: 'New international route pricing' },
    ],
    payments: [],
    alternativeVendors: ['RapidFreight', 'GlobalShip Co.'],
  }),
];

export const vendorService = {
  getAll: (): Vendor[] => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_VENDORS));
      return SEED_VENDORS;
    }
    return JSON.parse(raw) as Vendor[];
  },

  getById: (id: string): Vendor | undefined => {
    return vendorService.getAll().find(v => v.id === id);
  },

  save: (vendor: Vendor): Vendor => {
    const updated = { ...vendor, updatedAt: new Date().toISOString(), scorecard: computeScorecard(vendor) };
    const all = vendorService.getAll();
    const idx = all.findIndex(v => v.id === vendor.id);
    if (idx >= 0) all[idx] = updated;
    else all.push(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return updated;
  },

  create: (data: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt' | 'scorecard'>): Vendor => {
    const vendor = makeVendor({ ...data, id: uuidv4(), createdAt: new Date().toISOString() });
    const all = vendorService.getAll();
    all.push(vendor);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    return vendor;
  },

  remove: (id: string): void => {
    const all = vendorService.getAll().filter(v => v.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  },

  updateStatus: (id: string, status: VendorStatus): Vendor | undefined => {
    const vendor = vendorService.getById(id);
    if (!vendor) return undefined;
    return vendorService.save({ ...vendor, status });
  },
};

export const VENDOR_CATEGORIES: VendorCategory[] = [
  'Technology', 'Manufacturing', 'Agency', 'Healthcare', 'Logistics', 'Consulting', 'Other',
];

export const VENDOR_STATUSES: VendorStatus[] = [
  'Negotiation', 'Active', 'At-Risk', 'Renew', 'Ended',
];
