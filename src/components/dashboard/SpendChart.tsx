import type { FC } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Vendor } from '@/types';
import { computeSpendTrend } from '@/utils/analytics';
import { formatCurrency } from '@/utils/formatting';

interface SpendChartProps {
  vendors: Vendor[];
}

export const SpendChart: FC<SpendChartProps> = ({ vendors }) => {
  const data = computeSpendTrend(vendors);

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px',
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Monthly Spend Trend
        </div>
        <div style={{ fontSize: 20, fontFamily: 'var(--font-mono)', fontWeight: 500, marginTop: 2 }}>
          {formatCurrency(data.reduce((s, d) => s + d.spend, 0))}
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 6 }}>6-month total</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--amber)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--amber)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-accent)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--text-primary)',
            }}
            formatter={(v) => [formatCurrency(Number(v)), 'Spend']}
            labelStyle={{ color: 'var(--text-muted)' }}
          />
          <Area type="monotone" dataKey="spend" stroke="var(--amber)" strokeWidth={2} fill="url(#spendGrad)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
