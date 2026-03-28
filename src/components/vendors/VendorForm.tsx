import { type FC, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Vendor, VendorCategory, VendorStatus } from '@/types';
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from '@/services/vendorService';
import { X } from 'lucide-react';

interface VendorFormProps {
  vendor?: Vendor | null;
  onSave: (vendor: Vendor) => void;
  onClose: () => void;
}

const EMPTY: Partial<Vendor> = {
  name: '', category: 'Technology', status: 'Active',
  contactName: '', contactEmail: '', contactPhone: '', website: '',
  tags: [], notes: '', roi: 40,
  monthlySpend: [0, 0, 0, 0, 0, 0],
  alternativeVendors: [],
  contract: {
    id: uuidv4(), startDate: '', endDate: '', value: 0,
    renewalDate: '', autoRenew: false, terms: 'Net 30', documentUrl: '',
  },
  slaMetrics: [], deliverables: [], payments: [],
};

const Row: FC<{ label: string; children: React.ReactNode; half?: boolean }> = ({ label, children, half }) => (
  <div style={{ gridColumn: half ? 'span 1' : 'span 2' }}>
    <label>{label}</label>
    {children}
  </div>
);

export const VendorForm: FC<VendorFormProps> = ({ vendor, onSave, onClose }) => {
  const [form, setForm] = useState<Vendor>({
    id: vendor?.id ?? uuidv4(),
    name: vendor?.name ?? '',
    category: vendor?.category ?? 'Technology',
    status: vendor?.status ?? 'Active',
    contactName: vendor?.contactName ?? '',
    contactEmail: vendor?.contactEmail ?? '',
    contactPhone: vendor?.contactPhone ?? '',
    website: vendor?.website ?? '',
    tags: vendor?.tags ?? [],
    notes: vendor?.notes ?? '',
    roi: vendor?.roi ?? 40,
    monthlySpend: vendor?.monthlySpend ?? [0, 0, 0, 0, 0, 0],
    alternativeVendors: vendor?.alternativeVendors ?? [],
    contract: vendor?.contract ?? {
      id: uuidv4(), startDate: '', endDate: '', value: 0,
      renewalDate: '', autoRenew: false, terms: 'Net 30', documentUrl: '',
    },
    slaMetrics: vendor?.slaMetrics ?? [],
    deliverables: vendor?.deliverables ?? [],
    payments: vendor?.payments ?? [],
    scorecard: vendor?.scorecard ?? {
      performanceScore: 75, costEfficiencyScore: 70, riskScore: 80,
      overallScore: 75, lastUpdated: new Date().toISOString(), trend: 'Stable',
    },
    createdAt: vendor?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const set = (key: keyof Vendor, val: unknown) =>
    setForm(f => ({ ...f, [key]: val }));
  const setContract = (key: string, val: unknown) =>
    setForm(f => ({ ...f, contract: { ...f.contract, [key]: val } }));

  const [tagInput, setTagInput] = useState('');
  const [altInput, setAltInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Required';
    if (!form.contactName.trim()) errs.contactName = 'Required';
    if (!form.contract.startDate) errs.startDate = 'Required';
    if (!form.contract.endDate) errs.endDate = 'Required';
    if (!form.contract.renewalDate) errs.renewalDate = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave(form);
  };

  const inputStyle = (field: string) => ({
    borderColor: errors[field] ? 'var(--red)' : undefined,
  });

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-accent)',
        borderRadius: 'var(--radius-lg)',
        width: '100%', maxWidth: 680,
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
      }}>
        {/* Modal Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
        }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>
              {vendor ? 'Edit Vendor' : 'Add Vendor / Partner'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
              Fill in details to track relationship intelligence
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '6px 8px' }}>
            <X size={14} />
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', padding: 20, flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Row label="Vendor / Partner Name *" >
              <input value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="Acme Corp" style={inputStyle('name')} />
              {errors.name && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 3 }}>{errors.name}</div>}
            </Row>

            <Row label="Category" half>
              <select value={form.category} onChange={e => set('category', e.target.value as VendorCategory)}>
                {VENDOR_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Row>

            <Row label="Status" half>
              <select value={form.status} onChange={e => set('status', e.target.value as VendorStatus)}>
                {VENDOR_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Row>

            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ height: 1, background: 'var(--border)', margin: '4px 0 12px' }} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Contact</div>
            </div>

            <Row label="Contact Name *" half>
              <input value={form.contactName} onChange={e => set('contactName', e.target.value)}
                placeholder="Jane Smith" style={inputStyle('contactName')} />
              {errors.contactName && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 3 }}>{errors.contactName}</div>}
            </Row>

            <Row label="Email" half>
              <input type="email" value={form.contactEmail}
                onChange={e => set('contactEmail', e.target.value)} placeholder="jane@vendor.com" />
            </Row>

            <Row label="Phone" half>
              <input value={form.contactPhone} onChange={e => set('contactPhone', e.target.value)}
                placeholder="+1 555-000-0000" />
            </Row>

            <Row label="Website" half>
              <input value={form.website} onChange={e => set('website', e.target.value)} placeholder="vendor.com" />
            </Row>

            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ height: 1, background: 'var(--border)', margin: '4px 0 12px' }} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Contract</div>
            </div>

            <Row label="Contract Value ($)" half>
              <input type="number" value={form.contract.value}
                onChange={e => setContract('value', parseFloat(e.target.value) || 0)} placeholder="100000" />
            </Row>

            <Row label="Payment Terms" half>
              <input value={form.contract.terms}
                onChange={e => setContract('terms', e.target.value)} placeholder="Net 30" />
            </Row>

            <Row label="Start Date *" half>
              <input type="date" value={form.contract.startDate}
                onChange={e => setContract('startDate', e.target.value)} style={inputStyle('startDate')} />
              {errors.startDate && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 3 }}>{errors.startDate}</div>}
            </Row>

            <Row label="End Date *" half>
              <input type="date" value={form.contract.endDate}
                onChange={e => setContract('endDate', e.target.value)} style={inputStyle('endDate')} />
              {errors.endDate && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 3 }}>{errors.endDate}</div>}
            </Row>

            <Row label="Renewal Date *" half>
              <input type="date" value={form.contract.renewalDate}
                onChange={e => setContract('renewalDate', e.target.value)} style={inputStyle('renewalDate')} />
              {errors.renewalDate && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 3 }}>{errors.renewalDate}</div>}
            </Row>

            <Row label="Auto-Renew" half>
              <select value={form.contract.autoRenew ? 'yes' : 'no'}
                onChange={e => setContract('autoRenew', e.target.value === 'yes')}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </Row>

            <Row label="Contract Document URL">
              <input value={form.contract.documentUrl ?? ''}
                onChange={e => setContract('documentUrl', e.target.value)} placeholder="https://..." />
            </Row>

            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ height: 1, background: 'var(--border)', margin: '4px 0 12px' }} />
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Intelligence</div>
            </div>

            <Row label="Estimated ROI (%)" half>
              <input type="number" value={form.roi}
                onChange={e => set('roi', parseFloat(e.target.value) || 0)} placeholder="40" />
            </Row>

            <Row label="Alternative Vendors (pre-qualify)" half>
              <div style={{ display: 'flex', gap: 6 }}>
                <input value={altInput} onChange={e => setAltInput(e.target.value)}
                  placeholder="Vendor name" style={{ flex: 1 }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && altInput.trim()) {
                      set('alternativeVendors', [...form.alternativeVendors, altInput.trim()]);
                      setAltInput('');
                    }
                  }} />
                <button className="btn btn-ghost" onClick={() => {
                  if (altInput.trim()) { set('alternativeVendors', [...form.alternativeVendors, altInput.trim()]); setAltInput(''); }
                }} style={{ flexShrink: 0, padding: '7px 10px' }}>+</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                {form.alternativeVendors.map((alt, i) => (
                  <span key={i} style={{ fontSize: 11, background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 7px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    onClick={() => set('alternativeVendors', form.alternativeVendors.filter((_, j) => j !== i))}>
                    {alt} ×
                  </span>
                ))}
              </div>
            </Row>

            <Row label="Tags">
              <div style={{ display: 'flex', gap: 6 }}>
                <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                  placeholder="Add tag and press Enter" style={{ flex: 1 }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && tagInput.trim()) {
                      set('tags', [...form.tags, tagInput.trim()]); setTagInput('');
                    }
                  }} />
                <button className="btn btn-ghost" onClick={() => {
                  if (tagInput.trim()) { set('tags', [...form.tags, tagInput.trim()]); setTagInput(''); }
                }} style={{ flexShrink: 0, padding: '7px 10px' }}>+</button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                {form.tags.map((tag, i) => (
                  <span key={i} style={{ fontSize: 11, background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 7px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    onClick={() => set('tags', form.tags.filter((_, j) => j !== i))}>
                    {tag} ×
                  </span>
                ))}
              </div>
            </Row>

            <Row label="Notes">
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
                rows={3} placeholder="Internal notes about this vendor or partnership…"
                style={{ resize: 'vertical' }} />
            </Row>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 8,
          padding: '14px 20px', borderTop: '1px solid var(--border)',
        }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {vendor ? 'Save Changes' : 'Add Vendor'}
          </button>
        </div>
      </div>
    </div>
  );
};
