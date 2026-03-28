import { useState, useCallback, useEffect } from 'react';
import type { Vendor, VendorStatus } from '@/types';
import { vendorService } from '@/services/vendorService';
import { alertService } from '@/services/alertService';

export const useVendors = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    const data = vendorService.getAll();
    setVendors(data);
    alertService.regenerate(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const saveVendor = useCallback((vendor: Vendor) => {
    const saved = vendorService.save(vendor);
    refresh();
    return saved;
  }, [refresh]);

  const createVendor = useCallback((data: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt' | 'scorecard'>) => {
    const created = vendorService.create(data);
    refresh();
    return created;
  }, [refresh]);

  const deleteVendor = useCallback((id: string) => {
    vendorService.remove(id);
    refresh();
  }, [refresh]);

  const updateStatus = useCallback((id: string, status: VendorStatus) => {
    vendorService.updateStatus(id, status);
    refresh();
  }, [refresh]);

  return { vendors, loading, refresh, saveVendor, createVendor, deleteVendor, updateStatus };
};
