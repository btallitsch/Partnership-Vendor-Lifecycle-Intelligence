import type { FC } from 'react';
import {
  LayoutDashboard, Building2, BarChart3, BellRing, FileText,
  Zap, ChevronRight
} from 'lucide-react';

type Page = 'dashboard' | 'vendors' | 'scorecards' | 'alerts' | 'reports';

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  alertCount: number;
}

const NAV_ITEMS = [
  { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'vendors' as Page, label: 'Vendors & Partners', icon: Building2 },
  { id: 'scorecards' as Page, label: 'Scorecards', icon: BarChart3 },
  { id: 'alerts' as Page, label: 'Intelligence Alerts', icon: BellRing },
  { id: 'reports' as Page, label: 'Quarterly Reports', icon: FileText },
];

export const Sidebar: FC<SidebarProps> = ({ activePage, onNavigate, alertCount }) => {
  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <div style={{
            width: 28, height: 28,
            background: 'linear-gradient(135deg, var(--amber), #e07818)',
            borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={14} color="#000" fill="#000" />
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 17,
            color: 'var(--text-primary)',
            letterSpacing: '-0.02em',
          }}>
            PartnerIQ
          </span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', paddingLeft: 36, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Vendor Intelligence
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const hasAlert = item.id === 'alerts' && alertCount > 0;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 10px',
                borderRadius: 7,
                border: 'none',
                background: isActive ? 'var(--bg-active)' : 'transparent',
                color: isActive ? 'var(--amber)' : 'var(--text-secondary)',
                cursor: 'pointer',
                marginBottom: 2,
                transition: 'all 0.15s',
                position: 'relative',
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                fontWeight: isActive ? 500 : 400,
              }}
              onMouseEnter={e => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)';
              }}
              onMouseLeave={e => {
                if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              {isActive && (
                <div style={{
                  position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                  width: 3, height: 16, background: 'var(--amber)',
                  borderRadius: '0 2px 2px 0',
                }} />
              )}
              <Icon size={15} />
              <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
              {hasAlert && (
                <span style={{
                  background: 'var(--red)',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: 10,
                  minWidth: 18,
                  textAlign: 'center',
                }}>
                  {alertCount}
                </span>
              )}
              {isActive && <ChevronRight size={12} style={{ opacity: 0.5 }} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        color: 'var(--text-muted)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', animation: 'pulse-dot 2s infinite' }} />
          AI Intelligence Active
        </div>
        <div style={{ marginTop: 4, fontSize: 10, opacity: 0.6 }}>v1.0 — MVP</div>
      </div>
    </aside>
  );
};
