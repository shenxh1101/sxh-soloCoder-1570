import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Calendar, Filter, ChevronLeft, ChevronRight, Phone, MapPin } from 'lucide-react';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import CreateAppointmentModal from './CreateAppointmentModal';
import { formatDate, getTodayString } from '@/utils/date';
import { AppointmentStatus } from '@/types';
import { addDays, subDays } from 'date-fns';

export default function Appointments() {
  const navigate = useNavigate();
  const { appointments } = useAppointmentStore();
  const { getCustomerById } = useCustomerStore();
  const { getApplianceById } = useApplianceStore();
  const { getTechnicianById } = useTechnicianStore();

  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((a) => {
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        if (selectedDate && a.appointmentDate !== selectedDate) return false;
        if (searchKeyword) {
          const customer = getCustomerById(a.customerId);
          if (!customer) return false;
          const kw = searchKeyword.toLowerCase();
          if (
            !customer.name.toLowerCase().includes(kw) &&
            !customer.phone.includes(kw)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const dateCompare = b.appointmentDate.localeCompare(a.appointmentDate);
        if (dateCompare !== 0) return dateCompare;
        return a.timeSlot.localeCompare(b.timeSlot);
      });
  }, [appointments, selectedDate, statusFilter, searchKeyword, getCustomerById]);

  const handlePrevDay = () => {
    setSelectedDate(formatDate(subDays(new Date(selectedDate), 1)));
  };

  const handleNextDay = () => {
    setSelectedDate(formatDate(addDays(new Date(selectedDate), 1)));
  };

  const handleToday = () => {
    setSelectedDate(getTodayString());
  };

  const statusOptions: { value: AppointmentStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待出发' },
    { value: 'departed', label: '已出发' },
    { value: 'in_progress', label: '进行中' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">预约管理</h1>
          <p className="text-sm text-gray-500 mt-1">查看和管理所有预约订单</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-cyan-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-sky-500/25 transition-all"
        >
          <Plus className="w-5 h-5" />
          新建预约
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1">
            <button
              onClick={handlePrevDay}
              className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 text-sm font-medium text-sky-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
            >
              今天
            </button>
            <div className="flex items-center gap-2 px-3">
              <Calendar className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none w-32"
              />
            </div>
            <button
              onClick={handleNextDay}
              className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AppointmentStatus | 'all')}
              className="pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索客户姓名或电话..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  客户信息
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  服务项目
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  预约时间
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  服务师傅
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  金额
                </th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredAppointments.map((appointment) => {
                const customer = getCustomerById(appointment.customerId);
                const appliance = getApplianceById(appointment.applianceId);
                const technician = getTechnicianById(appointment.technicianId);
                if (!customer || !appliance || !technician) return null;

                return (
                  <tr
                    key={appointment.id}
                    className="hover:bg-gray-50/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/appointments/${appointment.id}`)}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white font-medium">
                          {customer.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{customer.name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {customer.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {appliance.name === '油烟机' && '🌀'}
                          {appliance.name === '空调' && '❄️'}
                          {appliance.name === '洗衣机' && '🧺'}
                          {appliance.name === '冰箱' && '🧊'}
                        </span>
                        <span className="text-gray-700">{appliance.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-700">{appointment.appointmentDate}</p>
                      <p className="text-xs text-gray-500">{appointment.timeSlot}</p>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{technician.avatar}</span>
                        <span className="text-gray-700">{technician.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-medium text-sky-600">¥{appliance.price}</span>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={appointment.status} />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button className="text-sky-600 hover:text-sky-700 text-sm font-medium">
                        查看详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredAppointments.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无预约记录</p>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4 text-sky-600 hover:text-sky-700 text-sm font-medium"
              >
                立即创建第一个预约
              </button>
            </div>
          )}
        </div>
      </div>

      <CreateAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        defaultDate={selectedDate}
      />
    </div>
  );
}
