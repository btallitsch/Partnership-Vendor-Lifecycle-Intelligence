import type { FC } from 'react';
import type { Alert } from '@/types';
import { riskToColor, formatDate } from '@/utils/formatting';
import { AlertTriangle, CheckCircle, X, Zap, Clock, CreditCard, FileText, BarChart2, Shield } from 'lucide-react';

interface AlertsPanelProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
  onActionTaken: (id: string) => void;
  showResolved?: boolean;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  SLA: <BarChart2 size={14} />,
  Payment: <CreditCard size={14} />,
  Contract: <FileText size={14} />,
  Performance: <Zap size={14} />,
  Renewal: <Clock size={14} />,
  Compliance: <Shield size={14} />,
};

const AlertCard: FC<{ alert: Alert; onDismiss: (id: string) => void; onActionTaken: (id: string) => void }> = ({
  alert, onDismiss, onActionTaken,
}) => {
  const color = riskToColor(alert.severity);
  const Icon = TYPE_ICONS[alert.type] ?? <AlertTriangle size={14} />;
  const resolved = alert.dismissed || alert.actionTaken;

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `1px solid ${resolved ? 'var(--border)' : `${color}40`}`,
      borderLeft: `3px solid ${resolved ? 'var(--text-muted)' : color}`,
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px',
      opacity: resolved ? 0.5 : 1,
      transition: 'all 0.2s',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {/* Icon */}
        <div style={{
          width: 32, height: 32, borderRadius: 8, flexShrink: 0,
          background: `${color}15`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
        }}>
          {Icon}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              color, background: `${color}15`, border: `1px solid ${color}30`,
              padding: '1px 6px', borderRadius: 4,
            }}>{alert.severity}</span>
            <span style={{
              fontSize: 10, color: 'var(--text-muted)', background: 'var(--bg-hover)',
              padding: '1px 6px', borderRadius: 4,
            }}>{alert.type}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
              {formatDate(alert.createdAt)}
            </span>
          </div>

          <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 4 }}>{alert.title}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>
            Vendor: <span style={{ color: 'var(--blue)' }}>{alert.vendorName}</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>
            {alert.message}
          </p>

          {/* Recommendation */}
          <div style={{
            background: 'var(--amber-glow)', border: '1px solid var(--amber-dim)',
            borderRadius: 7, padding: '8px 10px', fontSize: 12,
            color: 'var(--text-secondary)', lineHeight: 1.5,
          }}>
            <span style={{ color: 'var(--amber)', fontWeight: 600 }}>🤖 AI Recommendation: </span>
            {alert.recommendation}
          </div>

          {/* Actions */}
          {!resolved && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary" style={{ fontSize: 11, padding: '6px 12px' }}
                onClick={() => onActionTaken(alert.id)}>
                <CheckCircle size={12} /> Mark Resolved
              </button>
              <button className="btn btn-ghost" style={{ fontSize: 11, padding: '6px 10px' }}
                onClick={() => onDismiss(alert.id)}>
                <X size={12} /> Dismiss
              </button>
            </div>
          )}

          {resolved && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
              {alert.actionTaken ? '✅ Marked resolved' : '✕ Dismissed'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const AlertsPanel: FC<AlertsPanelProps> = ({ alerts, onDismiss, onActionTaken, showResolved = false }) => {
  const visible = showResolved ? alerts : alerts.filter(a => !a.dismissed && !a.actionTaken);

  if (visible.length === 0) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>✅</div>
        <div style={{ fontSize: 15, marginBottom: 6 }}>No active alerts</div>
        <div style={{ fontSize: 12 }}>Your vendor portfolio is clean. AI is monitoring continuously.</div>
      </div>
    );
  }

  // Group by severity
  const critical = visible.filter(a => a.severity === 'Critical');
  const high = visible.filter(a => a.severity === 'High');
  const medium = visible.filter(a => a.severity === 'Medium');
  const low = visible.filter(a => a.severity === 'Low');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {[
        { label: 'Critical', items: critical, color: 'var(--red)' },
        { label: 'High', items: high, color: '#f97316' },
        { label: 'Medium', items: medium, color: 'var(--amber)' },
        { label: 'Low', items: low, color: 'var(--text-muted)' },
      ].map(group =>
        group.items.length > 0 ? (
          <div key={group.label}>
            <div style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: group.color, marginBottom: 8, paddingLeft: 2,
            }}>
              {group.label} ({group.items.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {group.items.map(a => (
                <AlertCard key={a.id} alert={a} onDismiss={onDismiss} onActionTaken={onActionTaken} />
              ))}
            </div>
          </div>
        ) : null
      )}
    </div>
  );
};
