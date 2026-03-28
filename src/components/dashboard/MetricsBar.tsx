import type { FC } from 'react';
import type { DashboardMetrics } from '@/types';
import { formatCurrency } from '@/utils/formatting';
import { Building2, TrendingUp, AlertTriangle, DollarSign, BarChart2, Bell, Clock, CreditCard } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent?: string;
  trend?: 'up' | 'down' | 'neutral';
}

const MetricCard: FC<MetricCardProps> = ({ label, value, sub, icon, accent = 'var(--amber)', trend }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '16px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    transition: 'border-color 0.2s',
  }}>
    <div style={{
      width: 36, height: 36, borderRadius: 8,
      background: `${accent}15`,
      border: `1px solid ${accent}30`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
      color: accent,
    }}>
      {icon}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{
        fontSize: 22,
        fontFamily: 'var(--font-mono)',
        fontWeight: 500,
        color: 'var(--text-primary)',
        lineHeight: 1,
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: trend === 'down' ? 'var(--red)' : trend === 'up' ? 'var(--green)' : 'var(--text-muted)', marginTop: 3 }}>
          {sub}
        </div>
      )}
    </div>
  </div>
);

interface MetricsBarProps {
  metrics: DashboardMetrics;
}

export const MetricsBar: FC<MetricsBarProps> = ({ metrics }) => {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 12,
      marginBottom: 20,
    }}>
      <MetricCard
        label="Total Vendors"
        value={metrics.totalVendors}
        sub={`${metrics.activeVendors} active`}
        icon={<Building2 size={16} />}
        accent="var(--blue)"
      />
      <MetricCard
        label="Portfolio Value"
        value={formatCurrency(metrics.totalContractValue)}
        sub={`${formatCurrency(metrics.totalMonthlySpend)}/mo spend`}
        icon={<DollarSign size={16} />}
        accent="var(--amber)"
      />
      <MetricCard
        label="Avg Score"
        value={`${metrics.averageScore}/100`}
        sub={metrics.averageScore >= 75 ? 'Healthy portfolio' : 'Needs attention'}
        icon={<BarChart2 size={16} />}
        accent={metrics.averageScore >= 75 ? 'var(--green)' : 'var(--amber)'}
        trend={metrics.averageScore >= 75 ? 'up' : 'down'}
      />
      <MetricCard
        label="Active Alerts"
        value={metrics.pendingAlerts}
        sub={metrics.pendingAlerts > 0 ? 'Require action' : 'All clear'}
        icon={<Bell size={16} />}
        accent={metrics.pendingAlerts > 0 ? 'var(--red)' : 'var(--green)'}
        trend={metrics.pendingAlerts > 0 ? 'down' : 'up'}
      />
      <MetricCard
        label="At-Risk Vendors"
        value={metrics.atRiskVendors}
        sub={metrics.atRiskVendors > 0 ? 'Need review' : 'No risk flags'}
        icon={<AlertTriangle size={16} />}
        accent={metrics.atRiskVendors > 0 ? 'var(--red)' : 'var(--green)'}
        trend={metrics.atRiskVendors > 0 ? 'down' : 'neutral'}
      />
      <MetricCard
        label="Renewals (90d)"
        value={metrics.renewalsThisQuarter}
        sub="Contracts due"
        icon={<Clock size={16} />}
        accent="var(--amber)"
      />
      <MetricCard
        label="SLA Breaches"
        value={metrics.slaBreaches}
        sub={metrics.slaBreaches > 0 ? 'Below target' : 'All SLAs met'}
        icon={<TrendingUp size={16} />}
        accent={metrics.slaBreaches > 0 ? 'var(--amber)' : 'var(--green)'}
        trend={metrics.slaBreaches > 0 ? 'down' : 'up'}
      />
      <MetricCard
        label="Overdue Invoices"
        value={metrics.overduePayments}
        sub={metrics.overduePayments > 0 ? 'Pending payment' : 'Payments current'}
        icon={<CreditCard size={16} />}
        accent={metrics.overduePayments > 0 ? 'var(--red)' : 'var(--green)'}
        trend={metrics.overduePayments > 0 ? 'down' : 'up'}
      />
    </div>
  );
};
