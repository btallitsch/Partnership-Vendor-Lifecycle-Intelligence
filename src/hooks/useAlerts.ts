import { useState, useCallback, useEffect } from 'react';
import type { Alert } from '@/types';
import { alertService } from '@/services/alertService';

export const useAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const refresh = useCallback(() => {
    setAlerts(alertService.getAll());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const dismiss = useCallback((id: string) => {
    alertService.dismiss(id);
    refresh();
  }, [refresh]);

  const markActionTaken = useCallback((id: string) => {
    alertService.markActionTaken(id);
    refresh();
  }, [refresh]);

  const activeAlerts = alerts.filter(a => !a.dismissed && !a.actionTaken);
  const resolvedAlerts = alerts.filter(a => a.dismissed || a.actionTaken);

  return { alerts, activeAlerts, resolvedAlerts, refresh, dismiss, markActionTaken };
};
