import { type FC, useState } from 'react';
import type { Vendor } from '@/types';
import { ScorecardGrid } from '@/components/scorecards/ScorecardGrid';
import { Header } from '@/components/layout/Header';

interface ScorecardsPageProps {
  vendors: Vendor[];
  onSelectVendor: (id: string) => void;
}

export const ScorecardsPage: FC<ScorecardsPageProps> = ({ vendors, onSelectVendor }) => {
  const [search, setSearch] = useState('');
  const filtered = vendors.filter(v =>
    search === '' || v.name.toLowerCase().includes(search.toLowerCase())
  );

  const avg = vendors.length > 0
    ? Math.round(vendors.reduce((s, v) => s + v.scorecard.overallScore, 0) / vendors.length)
    : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header
        title="AI Scorecards"
        subtitle={`Portfolio average: ${avg}/100 · ${vendors.length} vendors scored`}
        searchValue={search}
        onSearch={setSearch}
      />
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="animate-fade">
        <ScorecardGrid
          vendors={filtered}
          onSelect={v => onSelectVendor(v.id)}
        />
      </div>
    </div>
  );
};
