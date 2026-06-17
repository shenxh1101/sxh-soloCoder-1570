import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MapPin,
  Car,
  Play,
  CheckCircle,
  Clock,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  MinusCircle,
  ChevronRight,
} from 'lucide-react';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import StatusBadge from '@/components/StatusBadge';
import { formatDateTime, formatDuration } from '@/utils/date';
import { EvaluationRating, EVALUATION_LABELS, EVALUATION_COLORS } from '@/types';

export default function AppointmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getAppointmentById, depart, startService, completeService, addEvaluation } = useAppointmentStore();
  const { getCustomerById } = useCustomerStore();
  const { getApplianceById } = useApplianceStore();
  const { getTechnicianById } = useTechnicianStore();

  const [evaluationText, setEvaluationText] = useState('');
  const [evaluationRating, setEvaluationRating] = useState<EvaluationRating | null>(null);
  const [showEvaluationForm, setShowEvaluationForm] = useState(false);

  const appointment = getAppointmentById(id || '');
  const customer = appointment ? getCustomerById(appointment.customerId) : null;
  const appliance = appointment ? getApplianceById(appointment.applianceId) : null;
  const technician = appointment ? getTechnicianById(appointment.technicianId) : null;
  const serviceRecord = appointment?.serviceRecord;

  if (!appointment || !customer || !appliance || !technician) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">工单不存在</p>
        <button
          onClick={() => navigate('/appointments')}
          className="mt-4 text-sky-600 hover:text-sky-700"
        >
          返回预约列表
        </button>
      </div>
    );
  }

  const handleDepart = () => {
    depart(appointment.id);
  };

  const handleStart = () => {
    startService(appointment.id);
  };

  const handleComplete = () => {
    if (evaluationText || evaluationRating) {
      completeService(appointment.id, {
        text: evaluationText,
        rating: evaluationRating || 'good',
      });
    } else {
      setShowEvaluationForm(true);
    }
  };

  const handleSubmitEvaluation = () => {
    if (appointment.status === 'completed') {
      addEvaluation(appointment.id, evaluationText, evaluationRating || 'good');
    } else {
      completeService(appointment.id, {
        text: evaluationText,
        rating: evaluationRating || 'good',
      });
    }
    setShowEvaluationForm(false);
  };

  const timeline = [
    {
      status: '预约创建',
      time: appointment.createdAt,
      done: true,
      icon: Clock,
      color: 'text-gray-500',
      bgColor: 'bg-gray-100',
    },
    {
      status: '师傅出发',
      time: serviceRecord?.departTime,
      done: !!serviceRecord?.departTime,
      icon: Car,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100',
    },
    {
      status: '开始服务',
      time: serviceRecord?.startTime,
      done: !!serviceRecord?.startTime,
      icon: Play,
      color: 'text-purple-500',
      bgColor: 'bg-purple-100',
    },
    {
      status: '服务完成',
      time: serviceRecord?.endTime,
      done: !!serviceRecord?.endTime,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-100',
    },
  ];

  const canDepart = appointment.status === 'pending';
  const canStart = appointment.status === 'departed';
  const canComplete = appointment.status === 'in_progress';

  const ratingOptions: { value: EvaluationRating; label: string; icon: any; color: string }[] = [
    { value: 'good', label: '好评', icon: ThumbsUp, color: 'text-green-600 bg-green-50' },
    { value: 'neutral', label: '中评', icon: MinusCircle, color: 'text-amber-600 bg-amber-50' },
    { value: 'bad', label: '差评', icon: ThumbsDown, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/appointments')}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">工单详情</h1>
          <p className="text-sm text-gray-500 mt-1">
            {appointment.appointmentDate} {appointment.timeSlot}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-400 flex items-center justify-center text-white text-xl font-bold">
                  {customer.name[0]}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">{customer.name}</h2>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {customer.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {customer.district}
                    </span>
                  </div>
                </div>
              </div>
              <StatusBadge status={appointment.status} />
            </div>

            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                {customer.address}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">服务进度</h3>

            <div className="space-y-0">
              {timeline.map((item, index) => {
                const Icon = item.icon;
                const isLast = index === timeline.length - 1;
                return (
                  <div key={item.status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          item.done ? item.bgColor : 'bg-gray-100'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${item.done ? item.color : 'text-gray-400'}`} />
                      </div>
                      {!isLast && (
                        <div
                          className={`w-0.5 flex-1 my-1 ${
                            item.done ? 'bg-green-300' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-6 flex-1">
                      <p
                        className={`font-medium ${
                          item.done ? 'text-gray-800' : 'text-gray-400'
                        }`}
                      >
                        {item.status}
                      </p>
                      {item.time ? (
                        <p className="text-sm text-gray-500 mt-1">
                          {formatDateTime(item.time)}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400 mt-1">待进行</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {serviceRecord?.durationMinutes && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-gray-600">服务时长</span>
                <span className="font-semibold text-gray-800">
                  {formatDuration(serviceRecord.durationMinutes)}
                </span>
              </div>
            )}
          </div>

          {(appointment.status === 'completed' || showEvaluationForm) && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-500" />
                客户评价
              </h3>

              {serviceRecord?.evaluationText && !showEvaluationForm ? (
                <div className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    {serviceRecord.evaluationRating === 'good' && (
                      <ThumbsUp className="w-4 h-4 text-green-500" />
                    )}
                    {serviceRecord.evaluationRating === 'neutral' && (
                      <MinusCircle className="w-4 h-4 text-amber-500" />
                    )}
                    {serviceRecord.evaluationRating === 'bad' && (
                      <ThumbsDown className="w-4 h-4 text-red-500" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        EVALUATION_COLORS[serviceRecord.evaluationRating || 'good']
                      }`}
                    >
                      {EVALUATION_LABELS[serviceRecord.evaluationRating || 'good']}
                    </span>
                  </div>
                  <p className="text-gray-700">{serviceRecord.evaluationText}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      评价等级
                    </label>
                    <div className="flex gap-3">
                      {ratingOptions.map((opt) => {
                        const Icon = opt.icon;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => setEvaluationRating(opt.value)}
                            className={`flex-1 py-3 rounded-xl flex flex-col items-center gap-1 transition-all border-2 ${
                              evaluationRating === opt.value
                                ? 'border-sky-400 bg-sky-50'
                                : 'border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <Icon className={`w-5 h-5 ${opt.color.split(' ')[0]}`} />
                            <span className="text-sm font-medium text-gray-700">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      评价内容
                    </label>
                    <textarea
                      placeholder="请输入客户评价..."
                      value={evaluationText}
                      onChange={(e) => setEvaluationText(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-none"
                    />
                  </div>
                  <button
                    onClick={handleSubmitEvaluation}
                    className="w-full py-3 bg-gradient-to-r from-sky-500 to-cyan-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-sky-500/25 transition-all"
                  >
                    保存评价
                  </button>
                </div>
              )}

              {serviceRecord?.evaluationText && !showEvaluationForm && (
                <button
                  onClick={() => setShowEvaluationForm(true)}
                  className="mt-4 text-sm text-sky-600 hover:text-sky-700"
                >
                  修改评价
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">服务信息</h3>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center text-xl">
                  {appliance.name === '油烟机' && '🌀'}
                  {appliance.name === '空调' && '❄️'}
                  {appliance.name === '洗衣机' && '🧺'}
                  {appliance.name === '冰箱' && '🧊'}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{appliance.name}清洗</p>
                  <p className="text-sm text-gray-500">{appliance.price}元/{appliance.unit}</p>
                </div>
                <span className="text-lg font-bold text-sky-600">
                  ¥{serviceRecord?.actualPrice || appliance.price}
                </span>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <span className="text-2xl">{technician.avatar}</span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{technician.name}</p>
                  <p className="text-sm text-gray-500">{technician.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {appointment.notes && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">备注</h3>
              <p className="text-gray-600 text-sm">{appointment.notes}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">快捷操作</h3>
            <div className="space-y-3">
              {canDepart && (
                <button
                  onClick={handleDepart}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-sky-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Car className="w-5 h-5" />
                  出发
                </button>
              )}

              {canStart && (
                <button
                  onClick={handleStart}
                  className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  开始服务
                </button>
              )}

              {canComplete && (
                <button
                  onClick={handleComplete}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  完成服务
                </button>
              )}

              {appointment.status === 'completed' && (
                <div className="p-4 bg-green-50 rounded-xl text-center">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-green-700 font-medium">服务已完成</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <Link
              to={`/customers/${customer.id}`}
              className="flex items-center justify-between text-sky-600 hover:text-sky-700"
            >
              <span className="font-medium">查看客户档案</span>
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
