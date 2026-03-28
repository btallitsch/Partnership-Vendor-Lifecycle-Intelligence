import type { FC } from 'react';
import { Search, Plus, RefreshCw } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  searchValue?: string;
  onSearch?: (val: string) => void;
  onAdd?: () => void;
  addLabel?: string;
  onRefresh?: () => void;
  rightContent?: React.ReactNode;
}

export const Header: FC<HeaderProps> = ({
  title, subtitle, searchValue, onSearch, onAdd, addLabel = 'Add New', onRefresh, rightContent
}) => {
  return (
    <div style={{
      height: 'var(--header-height)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 12,
      background: 'var(--bg-surface)',
      flexShrink: 0,
    }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 19, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
          {title}
        </h1>
        {subtitle && (
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{subtitle}</div>
        )}
      </div>

      {onSearch && (
        <div style={{ position: 'relative' }}>
          <Search size={13} style={{
            position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }} />
          <input
            type="text"
            placeholder="Search…"
            value={searchValue}
            onChange={e => onSearch(e.target.value)}
            style={{ paddingLeft: 30, width: 200 }}
          />
        </div>
      )}

      {onRefresh && (
        <button className="btn btn-ghost" onClick={onRefresh} style={{ padding: '7px 10px' }}>
          <RefreshCw size={13} />
        </button>
      )}

      {rightContent}

      {onAdd && (
        <button className="btn btn-primary" onClick={onAdd}>
          <Plus size={14} />
          {addLabel}
        </button>
      )}
    </div>
  );
};
