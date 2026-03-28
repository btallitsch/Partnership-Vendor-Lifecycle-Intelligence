import type { FC } from 'react';
import { statusToColor, riskToColor } from '@/utils/formatting';
import type { VendorStatus, RiskLevel } from '@/types';

interface StatusBadgeProps {
  status: VendorStatus;
}

export const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
  const color = statusToColor(status);
  return (
    <span className="badge" style={{
      background: `${color}18`,
      color,
      border: `1px solid ${color}40`,
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: '50%',
        background: color, display: 'inline-block',
      }} />
      {status}
    </span>
  );
};

interface RiskBadgeProps {
  risk: RiskLevel;
}

export const RiskBadge: FC<RiskBadgeProps> = ({ risk }) => {
  const color = riskToColor(risk);
  return (
    <span className="badge" style={{
      background: `${color}18`,
      color,
      border: `1px solid ${color}40`,
    }}>
      {risk}
    </span>
  );
};
