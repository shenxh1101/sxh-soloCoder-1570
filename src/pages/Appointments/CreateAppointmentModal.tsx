import { useState, useEffect } from 'react';
import Modal from '@/components/Modal';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import { UserPlus, Search, Check, AlertCircle } from 'lucide-react';
import { TIME_SLOTS } from '@/types';

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDate?: string;
}

export default function CreateAppointmentModal({ isOpen, onClose, defaultDate }: CreateAppointmentModalProps) {
  const { addAppointment, checkTimeSlotConflict } = useAppointmentStore();
  const { customers, searchCustomers, addCustomer } = useCustomerStore();
  const { appliances } = useApplianceStore();
  const { technicians } = useTechnicianStore();

  const [step, setStep] = useState<'select' | 'new'>('select');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');

  const [formData, setFormData] = useState({
    customerId: '',
    applianceId: '',
    technicianId: '',
    appointmentDate: defaultDate || new Date().toISOString().split('T')[0],
    timeSlot: '09:00-10:00',
    notes: '',
  });

  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    address: '',
  });

  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && defaultDate) {
      setFormData((prev) => ({ ...prev, appointmentDate: defaultDate }));
    }
  }, [defaultDate, isOpen]);

  useEffect(() => {
    if (formData.technicianId && formData.appointmentDate && formData.timeSlot) {
      const hasConflict = checkTimeSlotConflict(
        formData.technicianId,
        formData.appointmentDate,
        formData.timeSlot
      );
      setConflict(hasConflict);
    } else {
      setConflict(false);
    }
  }, [formData.technicianId, formData.appointmentDate, formData.timeSlot, checkTimeSlotConflict]);

  const filteredCustomers = searchQuery ? searchCustomers(searchQuery) : customers.slice(0, 10);

  const handleSubmit = () => {
    setError('');

    if (!formData.customerId) {
      setError('请选择客户');
      return;
    }
    if (!formData.applianceId) {
      setError('请选择家电类型');
      return;
    }
    if (!formData.technicianId) {
      setError('请选择师傅');
      return;
    }
    if (conflict) {
      setError('该时段已有预约，请选择其他时间或师傅');
      return;
    }

    addAppointment({
      customerId: formData.customerId,
      applianceId: formData.applianceId,
      technicianId: formData.technicianId,
      appointmentDate: formData.appointmentDate,
      timeSlot: formData.timeSlot,
      notes: formData.notes || null,
    });

    onClose();
    resetForm();
  };

  const handleCreateCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone || !newCustomer.address) {
      setError('请填写完整的客户信息');
      return;
    }

    addCustomer(newCustomer);

    const latest = customers[customers.length - 1];
    if (latest) {
      setFormData((prev) => ({ ...prev, customerId: latest.id }));
      setSelectedCustomerId(latest.id);
    }

    setStep('select');
    setNewCustomer({ name: '', phone: '', address: '' });
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      applianceId: '',
      technicianId: '',
      appointmentDate: defaultDate || new Date().toISOString().split('T')[0],
      timeSlot: '09:00-10:00',
      notes: '',
    });
    setSelectedCustomerId('');
    setSearchQuery('');
    setError('');
    setStep('select');
  };

  const activeAppliances = appliances.filter((a) => a.isActive);
  const activeTechnicians = technicians.filter((t) => t.isActive);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="新建预约" width="max-w-xl">
      <div className="space-y-5">
        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择客户
          </label>
          {step === 'select' ? (
            <div>
              <div className="relative mb-3">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索客户姓名或电话..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1 mb-3">
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, customerId: customer.id }));
                      setSelectedCustomerId(customer.id);
                    }}
                    className={`p-3 rounded-lg cursor-pointer transition-all flex items-center justify-between ${
                      selectedCustomerId === customer.id
                        ? 'bg-sky-50 border-2 border-sky-300'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white text-sm font-medium">
                        {customer.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{customer.name}</p>
                        <p className="text-xs text-gray-500">{customer.phone}</p>
                      </div>
                    </div>
                    {selectedCustomerId === customer.id && (
                      <Check className="w-4 h-4 text-sky-600" />
                    )}
                  </div>
                ))}
                {filteredCustomers.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-4">未找到客户</p>
                )}
              </div>
              <button
                onClick={() => setStep('new')}
                className="text-sm text-sky-600 hover:text-sky-700 flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" />
                新增客户
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="客户姓名"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <input
                type="text"
                placeholder="联系电话"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <input
                type="text"
                placeholder="详细地址"
                value={newCustomer.address}
                onChange={(e) => setNewCustomer((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setStep('select')}
                  className="flex-1 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  返回选择
                </button>
                <button
                  onClick={handleCreateCustomer}
                  className="flex-1 py-2 text-sm text-white bg-sky-500 hover:bg-sky-600 rounded-lg transition-colors"
                >
                  确认添加
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            家电类型
          </label>
          <div className="grid grid-cols-4 gap-2">
            {activeAppliances.map((appliance) => (
              <button
                key={appliance.id}
                onClick={() => setFormData((prev) => ({ ...prev, applianceId: appliance.id }))}
                className={`p-3 rounded-xl text-center transition-all border-2 ${
                  formData.applianceId === appliance.id
                    ? 'bg-sky-50 border-sky-300'
                    : 'bg-gray-50 border-transparent hover:bg-gray-100'
                }`}
              >
                <div className="text-2xl mb-1">
                  {appliance.name === '油烟机' && '🌀'}
                  {appliance.name === '空调' && '❄️'}
                  {appliance.name === '洗衣机' && '🧺'}
                  {appliance.name === '冰箱' && '🧊'}
                </div>
                <p className="text-sm font-medium text-gray-800">{appliance.name}</p>
                <p className="text-xs text-sky-600 font-medium">¥{appliance.price}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              预约日期
            </label>
            <input
              type="date"
              value={formData.appointmentDate}
              onChange={(e) => setFormData((prev) => ({ ...prev, appointmentDate: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              预约时段
            </label>
            <select
              value={formData.timeSlot}
              onChange={(e) => setFormData((prev) => ({ ...prev, timeSlot: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 appearance-none"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {conflict && (
          <div className="p-3 bg-amber-50 text-amber-700 text-sm rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            该时段已有预约，请选择其他时间或师傅
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            服务师傅
          </label>
          <div className="flex gap-3">
            {activeTechnicians.map((tech) => (
              <button
                key={tech.id}
                onClick={() => setFormData((prev) => ({ ...prev, technicianId: tech.id }))}
                className={`flex-1 p-3 rounded-xl flex items-center gap-3 transition-all border-2 ${
                  formData.technicianId === tech.id
                    ? 'bg-sky-50 border-sky-300'
                    : 'bg-gray-50 border-transparent hover:bg-gray-100'
                }`}
              >
                <span className="text-2xl">{tech.avatar}</span>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">{tech.name}</p>
                  <p className="text-xs text-gray-500">{tech.phone}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            备注
          </label>
          <textarea
            placeholder="客户特殊要求等..."
            value={formData.notes}
            onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
            rows={2}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-none"
          />
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={conflict}
            className={`flex-1 py-2.5 text-white rounded-xl font-medium transition-all ${
              conflict
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-sky-500 to-cyan-500 hover:shadow-lg hover:shadow-sky-500/25'
            }`}
          >
            确认预约
          </button>
        </div>
      </div>
    </Modal>
  );
}
