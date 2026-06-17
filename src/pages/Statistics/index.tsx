import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  Trophy,
  Medal,
  Award,
  TrendingUp,
  Users,
  DollarSign,
  ShoppingCart,
} from 'lucide-react';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const COLORS = ['#0ea5e9', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function Statistics() {
  const { appointments } = useAppointmentStore();
  const { customers } = useCustomerStore();
  const { appliances } = useApplianceStore();
  const { technicians } = useTechnicianStore();

  const completedAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'completed'),
    [appointments]
  );

  const applianceStats = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    completedAppointments.forEach((appt) => {
      const appliance = appliances.find((a) => a.id === appt.applianceId);
      if (!appliance) return;
      const current = map.get(appliance.name) || { count: 0, revenue: 0 };
      map.set(appliance.name, {
        count: current.count + 1,
        revenue: current.revenue + (appt.serviceRecord?.actualPrice || 0),
      });
    });
    return Array.from(map.entries()).map(([name, data]) => ({
      name,
      value: data.count,
      revenue: data.revenue,
    }));
  }, [completedAppointments, appliances]);

  const districtStats = useMemo(() => {
    const map = new Map<string, { customers: number; orders: number }>();
    customers.forEach((c) => {
      const district = c.district || '其他';
      const current = map.get(district) || { customers: 0, orders: 0 };
      map.set(district, { ...current, customers: current.customers + 1 });
    });
    completedAppointments.forEach((appt) => {
      const customer = customers.find((c) => c.id === appt.customerId);
      if (!customer) return;
      const district = customer.district || '其他';
      const current = map.get(district) || { customers: 0, orders: 0 };
      map.set(district, { ...current, orders: current.orders + 1 });
    });
    return Array.from(map.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 6);
  }, [customers, completedAppointments]);

  const technicianStats = useMemo(() => {
    return technicians
      .map((tech) => {
        const techAppts = completedAppointments.filter(
          (a) => a.technicianId === tech.id
        );
        const goodReviews = techAppts.filter(
          (a) => a.serviceRecord?.evaluationRating === 'good'
        ).length;
        const totalReviews = techAppts.filter(
          (a) => a.serviceRecord?.evaluationRating
        ).length;
        const totalDuration = techAppts.reduce((sum, a) => {
          return sum + (a.serviceRecord?.durationMinutes || 0);
        }, 0);
        const revenue = techAppts.reduce((sum, a) => {
          return sum + (a.serviceRecord?.actualPrice || 0);
        }, 0);
        return {
          id: tech.id,
          name: tech.name,
          avatar: tech.avatar,
          orders: techAppts.length,
          goodReviews,
          totalReviews,
          goodRate: totalReviews > 0 ? Math.round((goodReviews / totalReviews) * 100) : 0,
          totalDuration,
          revenue,
        };
      })
      .sort((a, b) => b.goodReviews - a.goodReviews);
  }, [technicians, completedAppointments]);

  const monthlyStats = useMemo(() => {
    const map = new Map<string, number>();
    const months = 6;
    const today = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = format(date, 'yyyy-MM');
      map.set(key, 0);
    }

    completedAppointments.forEach((appt) => {
      const month = appt.appointmentDate.substring(0, 7);
      if (map.has(month)) {
        map.set(month, map.get(month)! + (appt.serviceRecord?.actualPrice || 0));
      }
    });

    return Array.from(map.entries()).map(([month, revenue]) => ({
      month: month.substring(5) + '月',
      revenue,
    }));
  }, [completedAppointments]);

  const totalRevenue = completedAppointments.reduce(
    (sum, a) => sum + (a.serviceRecord?.actualPrice || 0),
    0
  );
  const totalOrders = completedAppointments.length;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 text-center text-gray-500 text-sm">{index + 1}</span>;
  };

  const statCards = [
    {
      label: '总收入',
      value: `¥${totalRevenue}`,
      icon: DollarSign,
      gradient: 'from-emerald-500 to-green-400',
    },
    {
      label: '总订单',
      value: totalOrders,
      icon: ShoppingCart,
      gradient: 'from-sky-500 to-cyan-400',
    },
    {
      label: '客户数',
      value: customers.length,
      icon: Users,
      gradient: 'from-purple-500 to-pink-400',
    },
    {
      label: '客单价',
      value: `¥${avgOrderValue}`,
      icon: TrendingUp,
      gradient: 'from-amber-500 to-orange-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">统计分析</h1>
        <p className="text-sm text-gray-500 mt-1">查看经营数据和各项统计指标</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-2">{card.value}</p>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">家电清洗统计</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={applianceStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {applianceStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [`${value}台`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 justify-center mt-4">
            {applianceStats.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-gray-600">
                  {item.name} ({item.value}台)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">小区订单排行</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="orders" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">月度收入趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => [`¥${value}`, '收入']} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  dot={{ fill: '#0ea5e9', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">师傅好评榜</h3>
          <div className="space-y-3">
            {technicianStats.map((tech, index) => (
              <div
                key={tech.id}
                className={`p-3 rounded-xl transition-all ${
                  index === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 flex items-center justify-center">
                    {getRankIcon(index)}
                  </div>
                  <span className="text-2xl">{tech.avatar}</span>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{tech.name}</p>
                    <p className="text-xs text-gray-500">
                      {tech.orders}单 · 好评率{tech.goodRate}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{tech.goodReviews}</p>
                    <p className="text-xs text-gray-500">好评</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">总好评数</span>
              <span className="font-medium text-gray-800">
                {technicianStats.reduce((sum, t) => sum + t.goodReviews, 0)} 条
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
