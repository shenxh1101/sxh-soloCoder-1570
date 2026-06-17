import { Bell, Search } from 'lucide-react';
import { formatDate } from '@/utils/date';

export default function Header() {
  const today = new Date();
  
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          {formatDate(today, 'yyyy年M月d日')}
        </h2>
        <p className="text-xs text-gray-500">
          {['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][today.getDay()]}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="搜索客户、订单..."
            className="w-64 h-9 pl-9 pr-4 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
          />
        </div>

        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
            店
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">管理员</p>
            <p className="text-xs text-gray-500">店主</p>
          </div>
        </div>
      </div>
    </header>
  );
}
