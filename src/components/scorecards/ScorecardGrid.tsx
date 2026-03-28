import type { FC } from 'react';
import type { Vendor } from '@/types';
import { scoreToColor, scoreToGrade, formatCurrency } from '@/utils/formatting';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { StatusBadge } from '@/components/vendors/StatusBadge';

interface ScorecardGridProps {
  vendors: Vendor[];
  onSelect: (vendor: Vendor) => void;
}

const ScoreMini: FC<{ score: number; label: string }> = ({ score, label }) => {
  const color = scoreToColor(score);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 16, fontFamily: 'var(--font-mono)', color, fontWeight: 700 }}>{score}</div>
      <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
    </div>
  );
};

export const ScorecardGrid: FC<ScorecardGridProps> = ({ vendors, onSelect }) => {
  const sorted = [...vendors].sort((a, b) => b.scorecard.overallScore - a.scorecard.overallScore);

  if (sorted.length === 0) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>No vendors to score.</div>;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
      {sorted.map((vendor, rank) => {
        const { scorecard } = vendor;
        const color = scoreToColor(scorecard.overallScore);
        const grade = scoreToGrade(scorecard.overallScore);
        const trendIcon = scorecard.trend === 'Improving'
          ? <TrendingUp size={12} color="var(--green)" />
          : scorecard.trend === 'Declining'
          ? <TrendingDown size={12} color="var(--red)" />
          : <Minus size={12} color="var(--text-muted)" />;

        return (
          <div
            key={vendor.id}
            onClick={() => onSelect(vendor)}
            style={{
              background: 'var(--bg-card)',
              border: `1px solid var(--border)`,
              borderTop: `3px solid ${color}`,
              borderRadius: 'var(--radius-lg)',
              padding: 16,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = `${color}80`)}
            onMouseLeave={e => {
              e.currentTarget.style.borderTopColor = color;
              (e.currentTarget as HTMLElement).style.borderLeftColor = 'var(--border)';
              (e.currentTarget as HTMLElement).style.borderRightColor = 'var(--border)';
              (e.currentTarget as HTMLElement).style.borderBottomColor = 'var(--border)';
            }}
          >
            {/* Rank + Name */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{
                    fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
                    background: 'var(--bg-hover)', padding: '1px 5px', borderRadius: 3,
                  }}>#{rank + 1}</span>
                  <StatusBadge status={vendor.status} />
                </div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{vendor.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{vendor.category}</div>
              </div>

              {/* Big grade */}
              <div style={{
                width: 52, height: 52, borderRadius: 10,
                background: `${color}15`,
                border: `2px solid ${color}50`,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, color, lineHeight: 1 }}>{grade}</span>
                <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>{scorecard.overallScore}</span>
              </div>
            </div>

            {/* Score breakdown */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: 8, padding: '10px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
              marginBottom: 10,
            }}>
              <ScoreMini score={scorecard.performanceScore} label="Perf" />
              <ScoreMini score={scorecard.costEfficiencyScore} label="Cost" />
              <ScoreMini score={scorecard.riskScore} label="Risk" />
            </div>

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                {trendIcon} {scorecard.trend}
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                ROI: <span style={{ color: vendor.roi >= 40 ? 'var(--green)' : 'var(--amber)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  {vendor.roi}%
                </span>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {formatCurrency(vendor.contract.value)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
