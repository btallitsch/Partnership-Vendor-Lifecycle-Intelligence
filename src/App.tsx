import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardPage } from '@/pages/DashboardPage';
import { VendorsPage } from '@/pages/VendorsPage';
import { ScorecardsPage } from '@/pages/ScorecardsPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { useVendors } from '@/hooks/useVendors';
import { useAlerts } from '@/hooks/useAlerts';
import type { VendorStatus } from '@/types';

type Page = 'dashboard' | 'vendors' | 'scorecards' | 'alerts' | 'reports';

function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);

  const { vendors, saveVendor, deleteVendor, updateStatus, refresh: refreshVendors } = useVendors();
  const { alerts, activeAlerts, refresh: refreshAlerts, dismiss, markActionTaken } = useAlerts();

  useEffect(() => { refreshAlerts(); }, [vendors, refreshAlerts]);

  const handleNavigate = (p: Page) => {
    setPage(p);
    if (p !== 'vendors') setSelectedVendorId(null);
  };

  const handleNavigateToVendor = (vendor: { id: string }) => {
    setSelectedVendorId(vendor.id);
    setPage('vendors');
  };

  const handleStatusChange = (id: string, status: VendorStatus) => {
    updateStatus(id, status);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar activePage={page} onNavigate={handleNavigate} alertCount={activeAlerts.length} />
      <main style={{
        marginLeft: 'var(--sidebar-width)', flex: 1,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        background: 'var(--bg-base)',
      }}>
        {page === 'dashboard' && (
          <DashboardPage
            vendors={vendors} alerts={alerts}
            onNavigateToVendor={handleNavigateToVendor}
            onNavigateAlerts={() => handleNavigate('alerts')}
          />
        )}
        {page === 'vendors' && (
          <VendorsPage
            vendors={vendors} onSave={saveVendor} onDelete={deleteVendor}
            onStatusChange={handleStatusChange} selectedVendorId={selectedVendorId}
            onSelectVendor={setSelectedVendorId}
          />
        )}
        {page === 'scorecards' && (
          <ScorecardsPage vendors={vendors}
            onSelectVendor={id => { setSelectedVendorId(id); setPage('vendors'); }} />
        )}
        {page === 'alerts' && (
          <AlertsPage alerts={alerts} onDismiss={dismiss} onActionTaken={markActionTaken}
            onRefresh={() => { refreshVendors(); refreshAlerts(); }} />
        )}
        {page === 'reports' && <ReportsPage vendors={vendors} />}
      </main>
    </div>
  );
}

export default App;
