import { type FC, useState } from 'react';
import type { Alert } from '@/types';
import { AlertsPanel } from '@/components/alerts/AlertsPanel';
import { Header } from '@/components/layout/Header';

interface AlertsPageProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
  onActionTaken: (id: string) => void;
  onRefresh: () => void;
}

export const AlertsPage: FC<AlertsPageProps> = ({ alerts, onDismiss, onActionTaken, onRefresh }) => {
  const [showResolved, setShowResolved] = useState(false);
  const active = alerts.filter(a => !a.dismissed && !a.actionTaken);
  const resolved = alerts.filter(a => a.dismissed || a.actionTaken);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header
        title="Intelligence Alerts"
        subtitle={`${active.length} active · ${resolved.length} resolved`}
        onRefresh={onRefresh}
        rightContent={
          <button
            className="btn btn-ghost"
            onClick={() => setShowResolved(s => !s)}
            style={{ fontSize: 12 }}
          >
            {showResolved ? 'Hide Resolved' : 'Show Resolved'}
          </button>
        }
      />
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="animate-fade">
        <AlertsPanel
          alerts={alerts}
          onDismiss={onDismiss}
          onActionTaken={onActionTaken}
          showResolved={showResolved}
        />
      </div>
    </div>
  );
};
