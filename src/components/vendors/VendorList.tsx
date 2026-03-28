import { type FC, useState } from 'react';
import type { Vendor, VendorStatus } from '@/types';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatDate, daysUntil, scoreToColor } from '@/utils/formatting';
import { ChevronRight, Trash2, Globe, User, Phone } from 'lucide-react';

interface VendorListProps {
  vendors: Vendor[];
  onSelect: (vendor: Vendor) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: VendorStatus) => void;
}

const STATUSES: VendorStatus[] = ['Negotiation', 'Active', 'At-Risk', 'Renew', 'Ended'];

export const VendorList: FC<VendorListProps> = ({ vendors, onSelect, onDelete, onStatusChange }) => {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  if (vendors.length === 0) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>🏢</div>
        <div style={{ fontSize: 15, marginBottom: 6 }}>No vendors found</div>
        <div style={{ fontSize: 12 }}>Add your first vendor or partner to get started.</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {vendors.map(vendor => {
        const renewalDays = daysUntil(vendor.contract.renewalDate);
        const isUrgent = renewalDays >= 0 && renewalDays <= 30;
        const scoreColor = scoreToColor(vendor.scorecard.overallScore);
        const slaBreaches = vendor.slaMetrics.filter(s => s.actual < s.target).length;

        return (
          <div
            key={vendor.id}
            onClick={() => onSelect(vendor)}
            style={{
              background: 'var(--bg-card)',
              border: `1px solid ${isUrgent ? 'var(--amber)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '14px 16px',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'grid',
              gridTemplateColumns: '1fr auto auto auto auto',
              alignItems: 'center',
              gap: 16,
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = isUrgent ? 'var(--amber)' : 'var(--border)')}
          >
            {/* Left: Name + Meta */}
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{vendor.name}</span>
                <StatusBadge status={vendor.status} />
                <span style={{
                  fontSize: 10, color: 'var(--text-muted)',
                  background: 'var(--bg-hover)', padding: '1px 6px',
                  borderRadius: 4, textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  {vendor.category}
                </span>
                {slaBreaches > 0 && (
                  <span style={{
                    fontSize: 10, background: 'var(--red-glow)', color: 'var(--red)',
                    border: '1px solid var(--red-dim)', padding: '1px 6px',
                    borderRadius: 4, fontWeight: 600,
                  }}>
                    {slaBreaches} SLA breach
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <User size={11} />{vendor.contactName}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Phone size={11} />{vendor.contactPhone}
                </span>
                {vendor.website && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Globe size={11} />{vendor.website}
                  </span>
                )}
              </div>
            </div>

            {/* Contract Value */}
            <div style={{ textAlign: 'right', minWidth: 90 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Contract</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>
                {formatCurrency(vendor.contract.value)}
              </div>
            </div>

            {/* Renewal */}
            <div style={{ textAlign: 'right', minWidth: 90 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Renewal</div>
              <div style={{
                fontSize: 12, fontFamily: 'var(--font-mono)',
                color: isUrgent ? 'var(--amber)' : 'var(--text-primary)',
                fontWeight: isUrgent ? 600 : 400,
              }}>
                {renewalDays >= 0 ? `${renewalDays}d` : formatDate(vendor.contract.renewalDate)}
              </div>
            </div>

            {/* Score + Status dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                border: `2px solid ${scoreColor}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: scoreColor,
                fontFamily: 'var(--font-mono)',
                background: `${scoreColor}12`,
              }}>
                {vendor.scorecard.overallScore}
              </div>
              <select
                value={vendor.status}
                onClick={e => e.stopPropagation()}
                onChange={e => {
                  e.stopPropagation();
                  onStatusChange(vendor.id, e.target.value as VendorStatus);
                }}
                style={{ width: 110, fontSize: 11 }}
              >
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={e => e.stopPropagation()}>
              {confirmDelete === vendor.id ? (
                <>
                  <button className="btn btn-danger" style={{ fontSize: 11, padding: '5px 8px' }}
                    onClick={() => { onDelete(vendor.id); setConfirmDelete(null); }}>
                    Confirm
                  </button>
                  <button className="btn btn-ghost" style={{ fontSize: 11, padding: '5px 8px' }}
                    onClick={() => setConfirmDelete(null)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button className="btn btn-ghost" style={{ padding: '6px 8px' }}
                    onClick={() => setConfirmDelete(vendor.id)}>
                    <Trash2 size={13} />
                  </button>
                  <button className="btn btn-ghost" style={{ padding: '6px 8px' }}
                    onClick={() => onSelect(vendor)}>
                    <ChevronRight size={13} />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
