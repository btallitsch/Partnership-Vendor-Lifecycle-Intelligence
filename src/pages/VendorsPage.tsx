import { type FC, useState, useMemo } from 'react';
import type { Vendor, VendorStatus, VendorCategory } from '@/types';
import { VendorList } from '@/components/vendors/VendorList';
import { VendorDetail } from '@/components/vendors/VendorDetail';
import { VendorForm } from '@/components/vendors/VendorForm';
import { Header } from '@/components/layout/Header';
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from '@/services/vendorService';

interface VendorsPageProps {
  vendors: Vendor[];
  onSave: (vendor: Vendor) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: VendorStatus) => void;
  selectedVendorId?: string | null;
  onSelectVendor: (id: string | null) => void;
}

type FilterStatus = 'All' | VendorStatus;
type FilterCategory = 'All' | VendorCategory;

export const VendorsPage: FC<VendorsPageProps> = ({
  vendors, onSave, onDelete, onStatusChange, selectedVendorId, onSelectVendor,
}) => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('All');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('All');
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  const selectedVendor = useMemo(
    () => vendors.find(v => v.id === selectedVendorId) ?? null,
    [vendors, selectedVendorId]
  );

  const filtered = useMemo(() => {
    return vendors.filter(v => {
      const matchSearch = search === '' ||
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.contactName.toLowerCase().includes(search.toLowerCase()) ||
        v.category.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === 'All' || v.status === filterStatus;
      const matchCategory = filterCategory === 'All' || v.category === filterCategory;
      return matchSearch && matchStatus && matchCategory;
    });
  }, [vendors, search, filterStatus, filterCategory]);

  if (selectedVendor) {
    return (
      <>
        <VendorDetail
          vendor={selectedVendor}
          onBack={() => onSelectVendor(null)}
          onEdit={v => { setEditingVendor(v); setShowForm(true); }}
          onStatusChange={onStatusChange}
        />
        {showForm && editingVendor && (
          <VendorForm
            vendor={editingVendor}
            onSave={v => { onSave(v); setShowForm(false); setEditingVendor(null); }}
            onClose={() => { setShowForm(false); setEditingVendor(null); }}
          />
        )}
      </>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Header
        title="Vendors & Partners"
        subtitle={`${vendors.length} total · ${vendors.filter(v => v.status === 'Active').length} active`}
        searchValue={search}
        onSearch={setSearch}
        onAdd={() => { setEditingVendor(null); setShowForm(true); }}
        addLabel="Add Vendor"
        rightContent={
          <div style={{ display: 'flex', gap: 8 }}>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as FilterStatus)}
              style={{ width: 130, fontSize: 12 }}
            >
              <option value="All">All Statuses</option>
              {VENDOR_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value as FilterCategory)}
              style={{ width: 140, fontSize: 12 }}
            >
              <option value="All">All Categories</option>
              {VENDOR_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        }
      />
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="animate-fade">
        <VendorList
          vendors={filtered}
          onSelect={v => onSelectVendor(v.id)}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      </div>

      {showForm && (
        <VendorForm
          vendor={editingVendor}
          onSave={v => { onSave(v); setShowForm(false); setEditingVendor(null); }}
          onClose={() => { setShowForm(false); setEditingVendor(null); }}
        />
      )}
    </div>
  );
};
