import type { FC } from 'react';
import type { Vendor } from '@/types';
import { QuarterlyReportView } from '@/components/reports/QuarterlyReportView';
import { Header } from '@/components/layout/Header';
import { getCurrentQuarter } from '@/utils/formatting';

interface ReportsPageProps {
  vendors: Vendor[];
}

export const ReportsPage: FC<ReportsPageProps> = ({ vendors }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header
        title="Quarterly Reports"
        subtitle={`AI-generated · ${getCurrentQuarter()}`}
      />
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="animate-fade">
        <QuarterlyReportView vendors={vendors} />
      </div>
    </div>
  );
};
