import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Phone, MapPin, Clock, ChevronRight, Plus } from 'lucide-react';
import { useCustomerStore } from '@/store/customerStore';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useApplianceStore } from '@/store/applianceStore';
import Modal from '@/components/Modal';
import { formatDate } from '@/utils/date';

export default function Customers() {
  const navigate = useNavigate();
  const { customers, addCustomer, searchCustomers } = useCustomerStore();
  const { getAppointmentsByCustomer } = useAppointmentStore();
  const { appliances } = useApplianceStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    address: '',
  });

  const filteredCustomers = useMemo(() => {
    if (searchKeyword) {
      return searchCustomers(searchKeyword);
    }
    return [...customers].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [customers, searchKeyword, searchCustomers]);

  const getLastServiceInfo = (customerId: string) => {
    const appointments = getAppointmentsByCustomer(customerId).filter(
      (a) => a.status === 'completed'
    );
    if (appointments.length === 0) {
      return { count: 0, lastDate: null, lastAppliance: null };
    }
    const lastAppt = appointments[0];
    const appliance = appliances.find((a) => a.id === lastAppt.applianceId);
    return {
      count: appointments.length,
      lastDate: lastAppt.appointmentDate,
      lastAppliance: appliance?.name,
    };
  };

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone || !newCustomer.address) {
      return;
    }
    addCustomer(newCustomer);
    setNewCustomer({ name: '', phone: '', address: '' });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">客户档案</h1>
          <p className="text-sm text-gray-500 mt-1">共 {customers.length} 位客户</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-cyan-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-sky-500/25 transition-all"
        >
          <Plus className="w-5 h-5" />
          新增客户
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索客户姓名、电话、地址..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {filteredCustomers.map((customer) => {
            const serviceInfo = getLastServiceInfo(customer.id);
            return (
              <div
                key={customer.id}
                onClick={() => navigate(`/customers/${customer.id}`)}
                className="p-5 rounded-2xl border border-gray-100 hover:border-sky-200 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white text-lg font-bold">
                      {customer.name[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">{customer.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3.5 h-3.5" />
                        {customer.phone}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-sky-500 transition-colors" />
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-gray-600 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-1">{customer.address}</span>
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                    <div className="flex items-center gap-1 text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="text-xs">
                        服务 {serviceInfo.count} 次
                      </span>
                    </div>
                    {serviceInfo.lastDate && (
                      <span className="text-xs text-gray-400">
                        上次：{formatDate(serviceInfo.lastDate, 'M月d日')}
                        {serviceInfo.lastAppliance && ` · ${serviceInfo.lastAppliance}`}
                      </span>
                    )}
                    {!serviceInfo.lastDate && (
                      <span className="text-xs text-gray-400">暂无服务记录</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredCustomers.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">未找到匹配的客户</p>
          </div>
        )}
      </div>

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="新增客户">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              客户姓名
            </label>
            <input
              type="text"
              placeholder="请输入客户姓名"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              联系电话
            </label>
            <input
              type="text"
              placeholder="请输入联系电话"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer((prev) => ({ ...prev, phone: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              详细地址
            </label>
            <input
              type="text"
              placeholder="请输入详细地址"
              value={newCustomer.address}
              onChange={(e) => setNewCustomer((prev) => ({ ...prev, address: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="flex-1 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleAddCustomer}
              className="flex-1 py-2.5 text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:shadow-lg hover:shadow-sky-500/25 rounded-xl font-medium transition-all"
            >
              确认添加
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
