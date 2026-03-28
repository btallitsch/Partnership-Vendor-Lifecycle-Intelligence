import type { FC } from 'react';
import type { Vendor, Alert } from '@/types';
import { MetricsBar } from '@/components/dashboard/MetricsBar';
import { SpendChart } from '@/components/dashboard/SpendChart';
import { computeDashboardMetrics } from '@/utils/analytics';
import { StatusBadge } from '@/components/vendors/StatusBadge';
import { formatCurrency, daysUntil, scoreToColor } from '@/utils/formatting';
import { riskToColor } from '@/utils/formatting';

interface DashboardPageProps {
  vendors: Vendor[];
  alerts: Alert[];
  onNavigateToVendor: (vendor: Vendor) => void;
  onNavigateAlerts: () => void;
}

export const DashboardPage: FC<DashboardPageProps> = ({
  vendors, alerts, onNavigateToVendor, onNavigateAlerts,
}) => {
  const metrics = computeDashboardMetrics(vendors, alerts);
  const activeAlerts = alerts.filter(a => !a.dismissed && !a.actionTaken).slice(0, 4);
  const urgentRenewals = vendors
    .filter(v => { const d = daysUntil(v.contract.renewalDate); return d >= 0 && d <= 90; })
    .sort((a, b) => daysUntil(a.contract.renewalDate) - daysUntil(b.contract.renewalDate))
    .slice(0, 4);

  return (
    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }} className="animate-fade">
      <MetricsBar metrics={metrics} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <SpendChart vendors={vendors} />

        {/* Top Vendors by Score */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
            Top Vendors by Score
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...vendors].sort((a, b) => b.scorecard.overallScore - a.scorecard.overallScore).slice(0, 5).map(v => {
              const color = scoreToColor(v.scorecard.overallScore);
              return (
                <div key={v.id} onClick={() => onNavigateToVendor(v)} style={{
                  display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                  padding: '6px 8px', borderRadius: 7, transition: 'background 0.15s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    border: `2px solid ${color}`, background: `${color}12`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700, color, fontFamily: 'var(--font-mono)',
                  }}>{v.scorecard.overallScore}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{v.category}</div>
                  </div>
                  <StatusBadge status={v.status} />
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {formatCurrency(v.contract.value)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Active Alerts preview */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Intelligence Alerts
            </div>
            {activeAlerts.length > 0 && (
              <button className="btn btn-ghost" onClick={onNavigateAlerts} style={{ fontSize: 11, padding: '4px 8px' }}>
                View all ({metrics.pendingAlerts})
              </button>
            )}
          </div>
          {activeAlerts.length === 0 ? (
            <div style={{ color: 'var(--green)', fontSize: 13 }}>✅ All clear — no active alerts.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeAlerts.map(a => (
                <div key={a.id} style={{
                  borderLeft: `3px solid ${riskToColor(a.severity)}`,
                  paddingLeft: 10, paddingTop: 4, paddingBottom: 4,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{a.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.vendorName}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Renewal pipeline */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
            Renewal Pipeline (90 days)
          </div>
          {urgentRenewals.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No renewals due in next 90 days.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {urgentRenewals.map(v => {
                const days = daysUntil(v.contract.renewalDate);
                const color = days <= 14 ? 'var(--red)' : days <= 30 ? 'var(--amber)' : 'var(--text-muted)';
                return (
                  <div key={v.id} onClick={() => onNavigateToVendor(v)} style={{
                    display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
                    padding: '6px 8px', borderRadius: 7, transition: 'background 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{v.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatCurrency(v.contract.value)}</div>
                    </div>
                    <div style={{
                      fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600, color,
                      background: `${color}15`, padding: '3px 8px', borderRadius: 5,
                      border: `1px solid ${color}30`,
                    }}>
                      {days}d
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
