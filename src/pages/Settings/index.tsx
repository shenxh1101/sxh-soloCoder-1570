import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X, Phone, Calendar } from 'lucide-react';
import { useApplianceStore } from '@/store/applianceStore';
import { useTechnicianStore } from '@/store/technicianStore';
import Modal from '@/components/Modal';
import { formatDate } from '@/utils/date';

export default function Settings() {
  const { appliances, addAppliance, updateAppliance, deleteAppliance } = useApplianceStore();
  const { technicians, addTechnician, updateTechnician, deleteTechnician } = useTechnicianStore();

  const [activeTab, setActiveTab] = useState<'appliance' | 'technician'>('appliance');

  const [isApplianceModalOpen, setIsApplianceModalOpen] = useState(false);
  const [editingAppliance, setEditingAppliance] = useState<string | null>(null);
  const [applianceForm, setApplianceForm] = useState({
    name: '',
    price: 0,
    unit: '台',
    icon: '',
  });

  const [isTechnicianModalOpen, setIsTechnicianModalOpen] = useState(false);
  const [editingTechnician, setEditingTechnician] = useState<string | null>(null);
  const [technicianForm, setTechnicianForm] = useState({
    name: '',
    phone: '',
    hireDate: formatDate(new Date()),
  });

  const openAddAppliance = () => {
    setEditingAppliance(null);
    setApplianceForm({ name: '', price: 0, unit: '台', icon: '' });
    setIsApplianceModalOpen(true);
  };

  const openEditAppliance = (id: string) => {
    const appliance = appliances.find((a) => a.id === id);
    if (appliance) {
      setEditingAppliance(id);
      setApplianceForm({
        name: appliance.name,
        price: appliance.price,
        unit: appliance.unit,
        icon: appliance.icon,
      });
      setIsApplianceModalOpen(true);
    }
  };

  const handleSaveAppliance = () => {
    if (!applianceForm.name || applianceForm.price <= 0) return;

    if (editingAppliance) {
      updateAppliance(editingAppliance, applianceForm);
    } else {
      addAppliance(applianceForm);
    }
    setIsApplianceModalOpen(false);
  };

  const openAddTechnician = () => {
    setEditingTechnician(null);
    setTechnicianForm({ name: '', phone: '', hireDate: formatDate(new Date()) });
    setIsTechnicianModalOpen(true);
  };

  const openEditTechnician = (id: string) => {
    const tech = technicians.find((t) => t.id === id);
    if (tech) {
      setEditingTechnician(id);
      setTechnicianForm({
        name: tech.name,
        phone: tech.phone,
        hireDate: tech.hireDate,
      });
      setIsTechnicianModalOpen(true);
    }
  };

  const handleSaveTechnician = () => {
    if (!technicianForm.name || !technicianForm.phone) return;

    if (editingTechnician) {
      updateTechnician(editingTechnician, technicianForm);
    } else {
      addTechnician(technicianForm);
    }
    setIsTechnicianModalOpen(false);
  };

  const getApplianceIcon = (name: string) => {
    if (name === '油烟机') return '🌀';
    if (name === '空调') return '❄️';
    if (name === '洗衣机') return '🧺';
    if (name === '冰箱') return '🧊';
    return '🔧';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">基础设置</h1>
        <p className="text-sm text-gray-500 mt-1">管理家电类型、价格和师傅信息</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('appliance')}
            className={`px-6 py-4 font-medium text-sm transition-colors relative ${
              activeTab === 'appliance'
                ? 'text-sky-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            家电管理
            {activeTab === 'appliance' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('technician')}
            className={`px-6 py-4 font-medium text-sm transition-colors relative ${
              activeTab === 'technician'
                ? 'text-sky-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            师傅管理
            {activeTab === 'technician' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500" />
            )}
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'appliance' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800">家电类型</h3>
                <button
                  onClick={openAddAppliance}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-sky-500/25 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  添加家电
                </button>
              </div>

              <div className="grid grid-cols-4 gap-4">
                {appliances.map((appliance) => (
                  <div
                    key={appliance.id}
                    className="p-5 rounded-2xl border border-gray-100 hover:border-sky-200 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-sky-100 flex items-center justify-center text-2xl">
                        {getApplianceIcon(appliance.name)}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditAppliance(appliance.id)}
                          className="p-1.5 rounded-lg hover:bg-gray-100"
                        >
                          <Edit2 className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => deleteAppliance(appliance.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-semibold text-gray-800">{appliance.name}</h4>
                    <p className="text-2xl font-bold text-sky-600 mt-1">
                      ¥{appliance.price}
                      <span className="text-sm font-normal text-gray-500">/{appliance.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'technician' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800">师傅信息</h3>
                <button
                  onClick={openAddTechnician}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-sky-500/25 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  添加师傅
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        师傅信息
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        联系电话
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
                        入职时间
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
                    {technicians.map((tech) => (
                      <tr key={tech.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center text-lg">
                              {tech.avatar}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{tech.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            {tech.phone}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {tech.hireDate}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              tech.isActive
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-500'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                tech.isActive ? 'bg-green-500' : 'bg-gray-400'
                              }`}
                            />
                            {tech.isActive ? '在职' : '离职'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditTechnician(tech.id)}
                              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                              <Edit2 className="w-4 h-4 text-gray-500" />
                            </button>
                            <button
                              onClick={() => deleteTechnician(tech.id)}
                              className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={isApplianceModalOpen}
        onClose={() => setIsApplianceModalOpen(false)}
        title={editingAppliance ? '编辑家电' : '添加家电'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              家电名称
            </label>
            <input
              type="text"
              placeholder="如：油烟机、空调"
              value={applianceForm.name}
              onChange={(e) =>
                setApplianceForm((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              价格（元）
            </label>
            <input
              type="number"
              placeholder="0"
              value={applianceForm.price}
              onChange={(e) =>
                setApplianceForm((prev) => ({ ...prev, price: Number(e.target.value) }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              计量单位
            </label>
            <input
              type="text"
              placeholder="台、次、小时..."
              value={applianceForm.unit}
              onChange={(e) =>
                setApplianceForm((prev) => ({ ...prev, unit: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => setIsApplianceModalOpen(false)}
              className="flex-1 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSaveAppliance}
              className="flex-1 py-2.5 text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:shadow-lg hover:shadow-sky-500/25 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isTechnicianModalOpen}
        onClose={() => setIsTechnicianModalOpen(false)}
        title={editingTechnician ? '编辑师傅' : '添加师傅'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              师傅姓名
            </label>
            <input
              type="text"
              placeholder="如：张师傅"
              value={technicianForm.name}
              onChange={(e) =>
                setTechnicianForm((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              联系电话
            </label>
            <input
              type="text"
              placeholder="请输入电话号码"
              value={technicianForm.phone}
              onChange={(e) =>
                setTechnicianForm((prev) => ({ ...prev, phone: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              入职日期
            </label>
            <input
              type="date"
              value={technicianForm.hireDate}
              onChange={(e) =>
                setTechnicianForm((prev) => ({ ...prev, hireDate: e.target.value }))
              }
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => setIsTechnicianModalOpen(false)}
              className="flex-1 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSaveTechnician}
              className="flex-1 py-2.5 text-white bg-gradient-to-r from-sky-500 to-cyan-500 hover:shadow-lg hover:shadow-sky-500/25 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
