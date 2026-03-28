import { type FC, useState } from 'react';
import type { Vendor, VendorStatus, Deliverable, PaymentRecord } from '@/types';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatCurrencyFull, formatDate, daysUntil, scoreToColor } from '@/utils/formatting';
import { forecastROI } from '@/utils/analytics';
import {
  ArrowLeft, Edit3, Globe, Mail, Phone, User, FileText,
  TrendingUp, TrendingDown, Minus, CheckCircle, Clock, AlertTriangle, DollarSign
} from 'lucide-react';

type Tab = 'overview' | 'sla' | 'deliverables' | 'payments' | 'scorecard';

interface VendorDetailProps {
  vendor: Vendor;
  onBack: () => void;
  onEdit: (vendor: Vendor) => void;
  onStatusChange: (id: string, status: VendorStatus) => void;
}

const SLABar: FC<{ name: string; target: number; actual: number; unit: string }> = ({ name, target, actual, unit }) => {
  const pct = Math.min(100, (actual / target) * 100);
  const passing = actual >= target;
  const color = passing ? 'var(--green)' : pct >= 85 ? 'var(--amber)' : 'var(--red)';
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
        <span style={{ color: 'var(--text-primary)' }}>{name}</span>
        <span style={{ fontFamily: 'var(--font-mono)', color }}>
          {actual}{unit} <span style={{ color: 'var(--text-muted)' }}>/ {target}{unit} target</span>
        </span>
      </div>
      <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
};

const DeliverableRow: FC<{ d: Deliverable }> = ({ d }) => {
  const iconMap: Record<string, React.ReactNode> = {
    Complete: <CheckCircle size={14} color="var(--green)" />,
    'In Progress': <Clock size={14} color="var(--blue)" />,
    Pending: <Clock size={14} color="var(--text-muted)" />,
    Overdue: <AlertTriangle size={14} color="var(--red)" />,
  };
  const colorMap: Record<string, string> = {
    Complete: 'var(--green)', 'In Progress': 'var(--blue)',
    Pending: 'var(--text-muted)', Overdue: 'var(--red)',
  };
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ marginTop: 2 }}>{iconMap[d.status]}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{d.title}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{d.description}</div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div style={{ fontSize: 11, color: colorMap[d.status], fontWeight: 600 }}>{d.status}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Due {formatDate(d.dueDate)}</div>
      </div>
    </div>
  );
};

const PaymentRow: FC<{ p: PaymentRecord }> = ({ p }) => {
  const colorMap: Record<string, string> = { Paid: 'var(--green)', Pending: 'var(--amber)', Overdue: 'var(--red)' };
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
      borderBottom: '1px solid var(--border)', fontSize: 13,
    }}>
      <div style={{ flex: 1 }}>
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 11 }}>{p.invoiceRef}</span>
        <div style={{ marginTop: 1 }}>{formatDate(p.date)}</div>
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{formatCurrencyFull(p.amount)}</div>
      <span style={{
        fontSize: 11, padding: '2px 8px', borderRadius: 4, fontWeight: 600,
        background: `${colorMap[p.status]}18`, color: colorMap[p.status],
        border: `1px solid ${colorMap[p.status]}40`,
      }}>{p.status}</span>
    </div>
  );
};

const ScoreRing: FC<{ score: number; label: string; size?: number }> = ({ score, label, size = 80 }) => {
  const color = scoreToColor(score);
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={6} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={6}
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
          style={{ transform: 'rotate(90deg)', transformOrigin: '50% 50%' }}
          fill={color} fontSize={size === 80 ? 16 : 20} fontFamily="var(--font-mono)" fontWeight={700}>
          {score}
        </text>
      </svg>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
    </div>
  );
};

export const VendorDetail: FC<VendorDetailProps> = ({ vendor, onBack, onEdit, onStatusChange }) => {
  const [tab, setTab] = useState<Tab>('overview');
  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'sla', label: `SLA Metrics (${vendor.slaMetrics.length})` },
    { id: 'deliverables', label: `Deliverables (${vendor.deliverables.length})` },
    { id: 'payments', label: `Payments (${vendor.payments.length})` },
    { id: 'scorecard', label: 'AI Scorecard' },
  ];

  const { scorecard } = vendor;
  const trendIcon = scorecard.trend === 'Improving'
    ? <TrendingUp size={13} color="var(--green)" />
    : scorecard.trend === 'Declining'
    ? <TrendingDown size={13} color="var(--red)" />
    : <Minus size={13} color="var(--text-muted)" />;

  const totalPaid = vendor.payments.filter(p => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  const totalOverdue = vendor.payments.filter(p => p.status === 'Overdue').reduce((s, p) => s + p.amount, 0);
  const projectedROI = forecastROI(vendor);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top bar */}
      <div style={{
        padding: '14px 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)',
        display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
      }}>
        <button className="btn btn-ghost" onClick={onBack} style={{ padding: '6px 10px' }}>
          <ArrowLeft size={14} /> Back
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>{vendor.name}</span>
            <StatusBadge status={vendor.status} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--bg-hover)', padding: '2px 7px', borderRadius: 4 }}>
              {vendor.category}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
              {trendIcon} {scorecard.trend}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            value={vendor.status}
            onChange={e => onStatusChange(vendor.id, e.target.value as VendorStatus)}
            style={{ width: 130, fontSize: 12 }}
          >
            {(['Negotiation', 'Active', 'At-Risk', 'Renew', 'Ended'] as VendorStatus[]).map(s =>
              <option key={s} value={s}>{s}</option>
            )}
          </select>
          <button className="btn btn-ghost" onClick={() => onEdit(vendor)}>
            <Edit3 size={13} /> Edit
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 2, padding: '0 24px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)', flexShrink: 0,
      }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '10px 14px', fontSize: 12, fontFamily: 'var(--font-body)',
              color: tab === t.id ? 'var(--amber)' : 'var(--text-muted)',
              borderBottom: `2px solid ${tab === t.id ? 'var(--amber)' : 'transparent'}`,
              marginBottom: -1,
              transition: 'color 0.15s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="animate-fade">
        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Contact */}
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 14 }}>Contact</div>
              {[
                { icon: <User size={13} />, label: 'Name', val: vendor.contactName },
                { icon: <Mail size={13} />, label: 'Email', val: vendor.contactEmail },
                { icon: <Phone size={13} />, label: 'Phone', val: vendor.contactPhone },
                { icon: <Globe size={13} />, label: 'Website', val: vendor.website },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)', marginTop: 1 }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.label}</div>
                    <div>{r.val || '—'}</div>
                  </div>
                </div>
              ))}
              {vendor.tags.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {vendor.tags.map(t => (
                    <span key={t} style={{
                      fontSize: 10, background: 'var(--bg-hover)', border: '1px solid var(--border)',
                      color: 'var(--text-secondary)', padding: '2px 7px', borderRadius: 4,
                    }}>{t}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Contract */}
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 14 }}>
                Contract
              </div>
              {[
                { label: 'Value', val: formatCurrencyFull(vendor.contract.value) },
                { label: 'Start', val: formatDate(vendor.contract.startDate) },
                { label: 'End', val: formatDate(vendor.contract.endDate) },
                { label: 'Renewal', val: `${formatDate(vendor.contract.renewalDate)} (${daysUntil(vendor.contract.renewalDate)}d)` },
                { label: 'Terms', val: vendor.contract.terms },
                { label: 'Auto-Renew', val: vendor.contract.autoRenew ? 'Yes' : 'No' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{r.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{r.val}</span>
                </div>
              ))}
              {vendor.contract.documentUrl && (
                <a href={vendor.contract.documentUrl} target="_blank" rel="noopener noreferrer" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8,
                  fontSize: 11, color: 'var(--blue)',
                }}>
                  <FileText size={11} /> View Contract Document
                </a>
              )}
            </div>

            {/* Financials */}
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 14 }}>
                Financials
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Paid to Date', val: formatCurrencyFull(totalPaid), color: 'var(--green)' },
                  { label: 'Overdue', val: totalOverdue > 0 ? formatCurrencyFull(totalOverdue) : '—', color: totalOverdue > 0 ? 'var(--red)' : 'var(--text-muted)' },
                  { label: 'ROI', val: `${vendor.roi}%`, color: vendor.roi > 40 ? 'var(--green)' : 'var(--amber)' },
                  { label: 'Projected ROI', val: `${projectedROI}%`, color: projectedROI > 40 ? 'var(--green)' : 'var(--amber)' },
                ].map(r => (
                  <div key={r.label} style={{
                    background: 'var(--bg-hover)', borderRadius: 8, padding: '10px 12px',
                  }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{r.label}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 15, color: r.color, fontWeight: 600 }}>{r.val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alternatives + Notes */}
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 10 }}>
                AI Notes & Alternatives
              </div>
              {vendor.notes && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                  {vendor.notes}
                </p>
              )}
              {vendor.alternativeVendors.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Pre-qualified alternatives:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {vendor.alternativeVendors.map(alt => (
                      <div key={alt} style={{
                        fontSize: 12, color: 'var(--text-secondary)',
                        background: 'var(--bg-hover)', padding: '5px 10px', borderRadius: 6,
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}>
                        <DollarSign size={10} style={{ color: 'var(--amber)' }} /> {alt}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SLA */}
        {tab === 'sla' && (
          <div className="card">
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 20 }}>
              SLA Performance
            </div>
            {vendor.slaMetrics.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No SLA metrics defined.</div>
            ) : (
              vendor.slaMetrics.map((sla, i) => (
                <SLABar key={i} {...sla} />
              ))
            )}
          </div>
        )}

        {/* Deliverables */}
        {tab === 'deliverables' && (
          <div className="card">
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>
              Deliverables
            </div>
            {vendor.deliverables.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No deliverables tracked.</div>
            ) : (
              vendor.deliverables.map(d => <DeliverableRow key={d.id} d={d} />)
            )}
          </div>
        )}

        {/* Payments */}
        {tab === 'payments' && (
          <div className="card">
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>
              Payment History
            </div>
            {vendor.payments.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No payment records.</div>
            ) : (
              vendor.payments.map(p => <PaymentRow key={p.id} p={p} />)
            )}
          </div>
        )}

        {/* Scorecard */}
        {tab === 'scorecard' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 20 }}>
                AI-Generated Performance Scorecard
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: 24 }}>
                <ScoreRing score={scorecard.overallScore} label="Overall" size={100} />
                <ScoreRing score={scorecard.performanceScore} label="Performance" />
                <ScoreRing score={scorecard.costEfficiencyScore} label="Cost Efficiency" />
                <ScoreRing score={scorecard.riskScore} label="Risk" />
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                {trendIcon}
                <span>Trend: <strong style={{ color: 'var(--text-primary)' }}>{scorecard.trend}</strong></span>
                <span style={{ marginLeft: 16 }}>Last updated: {formatDate(scorecard.lastUpdated)}</span>
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 12 }}>
                Scoring Breakdown
              </div>
              {[
                { label: 'SLA Compliance', pct: scorecard.performanceScore * 0.6, desc: 'Weighted from SLA actuals vs. targets' },
                { label: 'Deliverable Rate', pct: scorecard.performanceScore * 0.4, desc: 'Completed vs. overdue deliverables' },
                { label: 'Cost Efficiency', pct: scorecard.costEfficiencyScore, desc: 'ROI relative to contract value' },
                { label: 'Risk Index', pct: scorecard.riskScore, desc: 'Contract expiry, payment health, status' },
              ].map(r => (
                <div key={r.label} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span>{r.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: scoreToColor(r.pct) }}>{Math.round(r.pct)}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 2 }}>
                    <div style={{ height: '100%', width: `${r.pct}%`, background: scoreToColor(r.pct), borderRadius: 2 }} />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{r.desc}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 12 }}>
                AI Recommendations
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {scorecard.overallScore >= 80 && (
                  <div style={{ fontSize: 12, padding: '8px 10px', background: 'var(--green-glow)', border: '1px solid var(--green-dim)', borderRadius: 7, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    ✅ Strong performer. Consider expanding scope or negotiating preferred pricing at renewal.
                  </div>
                )}
                {scorecard.overallScore < 80 && scorecard.overallScore >= 60 && (
                  <div style={{ fontSize: 12, padding: '8px 10px', background: 'var(--amber-glow)', border: '1px solid var(--amber-dim)', borderRadius: 7, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    ⚠️ Average performance. Address specific SLA gaps before next renewal cycle.
                  </div>
                )}
                {scorecard.overallScore < 60 && (
                  <div style={{ fontSize: 12, padding: '8px 10px', background: 'var(--red-glow)', border: '1px solid var(--red-dim)', borderRadius: 7, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    🚨 At-risk vendor. Immediate performance review recommended. Begin evaluating alternatives.
                  </div>
                )}
                {vendor.roi < 30 && (
                  <div style={{ fontSize: 12, padding: '8px 10px', background: 'var(--amber-glow)', border: '1px solid var(--amber-dim)', borderRadius: 7, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    💡 Low ROI detected ({vendor.roi}%). Renegotiate contract terms or reduce scope to improve cost efficiency.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
