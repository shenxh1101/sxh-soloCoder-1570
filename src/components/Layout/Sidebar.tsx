import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  BarChart3,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: '今日概览', icon: LayoutDashboard },
  { path: '/appointments', label: '预约管理', icon: Calendar },
  { path: '/customers', label: '客户档案', icon: Users },
  { path: '/statistics', label: '统计分析', icon: BarChart3 },
  { path: '/settings', label: '基础设置', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-800">洁净管家</h1>
            <p className="text-xs text-gray-500">家电清洗管理系统</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-sky-50 text-sky-600 shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )
            }
          >
            <Icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        );
      })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-gradient-to-r from-sky-500 to-cyan-400 rounded-xl p-4 text-white">
          <p className="text-sm font-medium">今日天气晴</p>
          <p className="text-xs opacity-80 mt-1">适合清洗家电</p>
        </div>
      </div>
    </aside>
  );
}
