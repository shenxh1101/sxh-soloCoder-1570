import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Plus,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
} from 'lucide-react';
import { useCustomerStore } from '@/store/customerStore';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import StatusBadge from '@/components/StatusBadge';
import { formatDate, formatDateTime, formatDuration } from '@/utils/date';
import { EVALUATION_COLORS, EVALUATION_LABELS } from '@/types';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCustomerById } = useCustomerStore();
  const { getAppointmentsByCustomer } = useAppointmentStore();
  const { getApplianceById } = useApplianceStore();
  const { getTechnicianById } = useTechnicianStore();

  const customer = getCustomerById(id || '');
  const appointments = customer ? getAppointmentsByCustomer(customer.id) : [];

  const completedAppointments = appointments.filter((a) => a.status === 'completed');
  const totalSpent = completedAppointments.reduce((sum, a) => {
    return sum + (a.serviceRecord?.actualPrice || 0);
  }, 0);

  if (!customer) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">客户不存在</p>
        <button
          onClick={() => navigate('/customers')}
          className="mt-4 text-sky-600 hover:text-sky-700"
        >
          返回客户列表
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/customers')}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">客户详情</h1>
          <p className="text-sm text-gray-500 mt-1">查看客户信息和历史服务记录</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white text-2xl font-bold">
                  {customer.name[0]}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">{customer.name}</h2>
                  <p className="text-gray-500 flex items-center gap-1 mt-1">
                    <Phone className="w-4 h-4" />
                    {customer.phone}
                  </p>
                </div>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-600 rounded-xl text-sm font-medium hover:bg-sky-100 transition-colors">
                <Plus className="w-4 h-4" />
                新建预约
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-800">{appointments.length}</p>
                <p className="text-sm text-gray-500 mt-1">总预约数</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-gray-800">{completedAppointments.length}</p>
                <p className="text-sm text-gray-500 mt-1">已完成服务</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-sky-600">¥{totalSpent}</p>
                <p className="text-sm text-gray-500 mt-1">累计消费</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">服务历史</h3>
              <span className="text-sm text-gray-500">共 {completedAppointments.length} 条记录</span>
            </div>

            {appointments.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">暂无服务记录</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((appointment) => {
                  const appliance = getApplianceById(appointment.applianceId);
                  const technician = getTechnicianById(appointment.technicianId);
                  if (!appliance || !technician) return null;

                  return (
                    <div
                      key={appointment.id}
                      onClick={() => navigate(`/appointments/${appointment.id}`)}
                      className="p-4 rounded-xl border border-gray-100 hover:border-sky-200 hover:shadow-sm transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center text-xl">
                            {appliance.name === '油烟机' && '🌀'}
                            {appliance.name === '空调' && '❄️'}
                            {appliance.name === '洗衣机' && '🧺'}
                            {appliance.name === '冰箱' && '🧊'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {appliance.name}清洗
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                              <span>
                                {formatDate(appointment.appointmentDate, 'M月d日')}
                              </span>
                              <span>·</span>
                              <span>{appointment.timeSlot}</span>
                              <span>·</span>
                              <span>{technician.name}</span>
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={appointment.status} />
                      </div>

                      {appointment.serviceRecord && (
                        <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between text-sm">
                          {appointment.serviceRecord.durationMinutes && (
                            <div className="flex items-center gap-1 text-gray-500">
                              <Clock className="w-3.5 h-3.5" />
                              <span>
                                服务时长 {formatDuration(appointment.serviceRecord.durationMinutes)}
                              </span>
                            </div>
                          )}

                          {appointment.serviceRecord.evaluationRating && (
                            <div className="flex items-center gap-1">
                              {appointment.serviceRecord.evaluationRating === 'good' && (
                                <ThumbsUp className="w-3.5 h-3.5 text-green-500" />
                              )}
                              {appointment.serviceRecord.evaluationRating === 'neutral' && (
                                <MinusCircle className="w-3.5 h-3.5 text-amber-500" />
                              )}
                              {appointment.serviceRecord.evaluationRating === 'bad' && (
                                <ThumbsDown className="w-3.5 h-3.5 text-red-500" />
                              )}
                              <span
                                className={`text-xs ${
                                  EVALUATION_COLORS[appointment.serviceRecord.evaluationRating]
                                }`}
                              >
                                {EVALUATION_LABELS[appointment.serviceRecord.evaluationRating]}
                              </span>
                            </div>
                          )}

                          {appointment.serviceRecord.actualPrice && (
                            <span className="font-medium text-sky-600">
                              ¥{appointment.serviceRecord.actualPrice}
                            </span>
                          )}
                        </div>
                      )}

                      {appointment.serviceRecord?.evaluationText && (
                        <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-600 italic">
                            "{appointment.serviceRecord.evaluationText}"
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">基本信息</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-500">地址</p>
                  <p className="text-gray-700">{customer.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-500">小区</p>
                  <p className="text-gray-700">{customer.district}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-500">建档时间</p>
                  <p className="text-gray-700">{formatDateTime(customer.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {completedAppointments.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">最近服务</h3>
              <div className="p-4 bg-sky-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2">
                  上次服务：{formatDate(completedAppointments[0].appointmentDate)}
                </p>
                {(() => {
                  const appliance = getApplianceById(completedAppointments[0].applianceId);
                  return appliance ? (
                    <p className="font-medium text-gray-800">{appliance.name}清洗</p>
                  ) : null;
                })()}
                <p className="text-xs text-gray-500 mt-2">
                  建议下次清洗时间：{formatDate(
                    new Date(
                      new Date(completedAppointments[0].appointmentDate).getTime() +
                        90 * 24 * 60 * 60 * 1000
                    ),
                    'yyyy年M月'
                  )}
                </p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <Link
              to={`/appointments?customerId=${customer.id}`}
              className="flex items-center justify-between text-sky-600 hover:text-sky-700"
            >
              <span className="font-medium">查看全部预约</span>
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
