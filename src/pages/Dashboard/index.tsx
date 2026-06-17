import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, CheckCircle, Clock, MapPin, ChevronRight, Play, Car } from 'lucide-react';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import StatusBadge from '@/components/StatusBadge';
import { TIME_SLOTS, STATUS_LABELS } from '@/types';
import { formatDuration } from '@/utils/date';

export default function Dashboard() {
  const navigate = useNavigate();
  const { getTodayAppointments, depart, startService } = useAppointmentStore();
  const { getCustomerById } = useCustomerStore();
  const { getApplianceById } = useApplianceStore();
  const { getTechnicianById } = useTechnicianStore();

  const todayAppointments = getTodayAppointments();

  const stats = useMemo(() => {
    const total = todayAppointments.length;
    const completed = todayAppointments.filter((a) => a.status === 'completed').length;
    const inProgress = todayAppointments.filter(
      (a) => a.status === 'in_progress' || a.status === 'departed'
    ).length;
    const pending = todayAppointments.filter((a) => a.status === 'pending').length;
    return { total, completed, inProgress, pending };
  }, [todayAppointments]);

  const occupiedSlots = useMemo(() => {
    const map = new Map<string, { appointment: typeof todayAppointments[0]; customer: any; appliance: any }>();
    todayAppointments.forEach((a) => {
      const customer = getCustomerById(a.customerId);
      const appliance = getApplianceById(a.applianceId);
      if (customer && appliance) {
        map.set(a.timeSlot, { appointment: a, customer, appliance });
      }
    });
    return map;
  }, [todayAppointments, getCustomerById, getApplianceById]);

  const pendingAppointments = todayAppointments.filter(
    (a) => a.status === 'pending' || a.status === 'departed'
  );

  const handleDepart = (id: string) => {
    depart(id);
  };

  const handleStart = (id: string) => {
    startService(id);
  };

  const statCards = [
    {
      label: '今日工单',
      value: stats.total,
      icon: ClipboardList,
      gradient: 'from-sky-500 to-cyan-400',
      bgLight: 'bg-sky-50',
    },
    {
      label: '待出发',
      value: stats.pending,
      icon: Clock,
      gradient: 'from-amber-500 to-orange-400',
      bgLight: 'bg-amber-50',
    },
    {
      label: '进行中',
      value: stats.inProgress,
      icon: MapPin,
      gradient: 'from-purple-500 to-pink-400',
      bgLight: 'bg-purple-50',
    },
    {
      label: '已完成',
      value: stats.completed,
      icon: CheckCircle,
      gradient: 'from-emerald-500 to-green-400',
      bgLight: 'bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">今日概览</h1>
          <p className="text-sm text-gray-500 mt-1">查看今日工单安排和服务进度</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${card.bgLight} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 bg-gradient-to-br ${card.gradient} bg-clip-text text-transparent`} style={{color: 'transparent', backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))`}} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">今日时间轴</h2>
            <span className="text-sm text-gray-500">{todayAppointments.length} 个预约</span>
          </div>

          <div className="space-y-3">
            {TIME_SLOTS.map((slot) => {
              const data = occupiedSlots.get(slot);
              const isOccupied = !!data;
              const [startTime] = slot.split('-');

              return (
                <div key={slot} className="flex items-start gap-4">
                  <div className="w-16 flex-shrink-0">
                    <span className="text-sm font-medium text-gray-500">{startTime}</span>
                  </div>
                  <div className="flex-1">
                    {isOccupied ? (
                      <div
                        className="p-3 rounded-xl cursor-pointer hover:shadow-md transition-all border border-transparent hover:border-sky-200"
                        style={{
                          backgroundColor:
                            data.appointment.status === 'completed'
                              ? '#ecfdf5'
                              : data.appointment.status === 'in_progress'
                              ? '#faf5ff'
                              : data.appointment.status === 'departed'
                              ? '#eff6ff'
                              : '#f0f9ff',
                        }}
                        onClick={() => navigate(`/appointments/${data.appointment.id}`)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                              style={{
                                backgroundColor:
                                  data.appointment.status === 'completed'
                                    ? '#d1fae5'
                                    : data.appointment.status === 'in_progress'
                                    ? '#f3e8ff'
                                    : '#e0f2fe',
                              }}
                            >
                              {data.appliance.name === '油烟机' && '🌀'}
                              {data.appliance.name === '空调' && '❄️'}
                              {data.appliance.name === '洗衣机' && '🧺'}
                              {data.appliance.name === '冰箱' && '🧊'}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{data.customer.name}</p>
                              <p className="text-xs text-gray-500">
                                {data.appliance.name} · {data.appliance.price}元
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={data.appointment.status} />
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl border-2 border-dashed border-gray-200 text-center">
                        <span className="text-xs text-gray-400">空档</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">待处理工单</h2>
            <button
              onClick={() => navigate('/appointments')}
              className="text-sm text-sky-600 hover:text-sky-700 flex items-center gap-1"
            >
              全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {pendingAppointments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-gray-500">今日工单全部完成啦！</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingAppointments.map((appt) => {
                const customer = getCustomerById(appt.customerId);
                const appliance = getApplianceById(appt.applianceId);
                const technician = getTechnicianById(appt.technicianId);
                if (!customer || !appliance || !technician) return null;

                return (
                  <div
                    key={appt.id}
                    className="p-4 rounded-xl border border-gray-100 hover:border-sky-200 hover:shadow-sm transition-all cursor-pointer"
                    onClick={() => navigate(`/appointments/${appt.id}`)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white font-medium">
                          {customer.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{customer.name}</p>
                          <p className="text-xs text-gray-500">{appt.timeSlot}</p>
                        </div>
                      </div>
                      <StatusBadge status={appt.status} />
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <span>{appliance.name}</span>
                        <span className="text-gray-300">·</span>
                        <span>{technician.name}</span>
                      </div>
                      <span className="font-medium text-sky-600">¥{appliance.price}</span>
                    </div>

                    {appt.status === 'pending' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDepart(appt.id);
                        }}
                        className="w-full mt-3 py-2 rounded-lg bg-sky-500 text-white text-sm font-medium hover:bg-sky-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Car className="w-4 h-4" />
                        出发
                      </button>
                    )}

                    {appt.status === 'departed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStart(appt.id);
                        }}
                        className="w-full mt-3 py-2 rounded-lg bg-purple-500 text-white text-sm font-medium hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        开始服务
                      </button>
                    )}

                    {appt.serviceRecord?.durationMinutes && (
                      <div className="mt-2 text-xs text-gray-500 text-right">
                        服务时长：{formatDuration(appt.serviceRecord.durationMinutes)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
