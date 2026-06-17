import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Customer } from '@/types';
import { getDefaultCustomers } from '@/utils/mockData';
import { generateId } from '@/utils/date';
import { extractDistrict } from '@/utils/date';

interface CustomerState {
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'district'>) => string;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  getCustomerById: (id: string) => Customer | undefined;
  searchCustomers: (keyword: string) => Customer[];
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      customers: getDefaultCustomers(),
      addCustomer: (customer) => {
        const now = new Date().toISOString();
        const district = extractDistrict(customer.address);
        const newId = generateId();
        set((state) => ({
          customers: [
            ...state.customers,
            { ...customer, id: newId, district, createdAt: now, updatedAt: now },
          ],
        }));
        return newId;
      },
      updateCustomer: (id, updates) => {
        const now = new Date().toISOString();
        let district = updates.district;
        if (updates.address && !updates.district) {
          district = extractDistrict(updates.address) as any;
        }
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...updates, district: district || c.district, updatedAt: now } : c
          ),
        }));
      },
      deleteCustomer: (id) =>
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        })),
      getCustomerById: (id) => get().customers.find((c) => c.id === id),
      searchCustomers: (keyword) => {
        const kw = keyword.toLowerCase();
        return get().customers.filter(
          (c) =>
            c.name.toLowerCase().includes(kw) ||
            c.phone.includes(kw) ||
            c.address.toLowerCase().includes(kw)
        );
      },
    }),
    {
      name: 'customer-store',
    }
  )
);
