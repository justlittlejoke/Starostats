import { useState, useEffect } from 'react';
import { Calendar, Maximize2, Download } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Input } from '../components/Input';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { groupsApi, Group } from '../../api/groups';
import { attendanceApi, AttendanceStats } from '../../api/attendance';

interface StatisticsPageProps {
  onLogout: () => void;
  onTabChange?: (tab: string) => void;
  activeTab?: string;
  showSettings?: boolean;
  onSettings?: () => void;
  userRole?: string;
}

const EMPTY_STATS: AttendanceStats = {
  attendance_rate: 0,
  total_classes: 0,
  attended_classes: 0,
  status_breakdown: { present: 0, sick: 0, excused: 0, absent: 0 },
  by_date: [],
};

export function StatisticsPage({ onLogout, onTabChange, activeTab = 'statistics', showSettings, onSettings, userRole }: StatisticsPageProps) {
  const [activeSubTab, setActiveSubTab] = useState('general');
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState<AttendanceStats>(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState(false);

  const subTabs = [
    { id: 'general', label: 'Общая статистика' },
    { id: 'dates', label: 'По датам' },
  ];

  useEffect(() => {
    groupsApi.list().then((data) => {
      setGroups(data);
      if (data.length > 0) setSelectedGroupId(data[0].id);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedGroupId) return;
    setIsLoading(true);
    attendanceApi.statistics({
      group_id: selectedGroupId,
      date_from: dateFrom,
      date_to: dateTo,
    }).then((data) => {
      setStats(data);
    }).catch(console.error)
      .finally(() => setIsLoading(false));
  }, [selectedGroupId, dateFrom, dateTo]);

  const { status_breakdown: sb, by_date } = stats;
  const total = sb.present + sb.sick + sb.excused + sb.absent || 1;

  const attendanceData = [
    { name: 'Присутствовали', value: Math.round(sb.present / total * 100), color: '#7C5CFF' },
    { name: 'Отсутствовали', value: Math.round((total - sb.present) / total * 100), color: '#FF6B6B' },
  ];

  const statusData = [
    { name: 'Присутствовал', value: Math.round(sb.present / total * 100), color: '#7C5CFF' },
    { name: 'Болел', value: Math.round(sb.sick / total * 100), color: '#FFB020' },
    { name: 'Уважительная', value: Math.round(sb.excused / total * 100), color: '#34C3D6' },
    { name: 'Прогул', value: Math.round(sb.absent / total * 100), color: '#FF6B6B' },
  ];

  const chartData = by_date.map((d) => ({
    date: d.date.slice(5).replace('-', '.'),
    present: d.present,
    absent: d.absent + d.sick + d.excused,
  }));

  return (
    <div className="min-h-screen px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <Navigation
          onLogout={onLogout}
          onTabChange={onTabChange}
          activeTab={activeTab}
          showSettings={showSettings}
          onSettings={onSettings}
          userRole={userRole}
        />

        {/* Sub tabs */}
        <div className="flex gap-6 mb-8 border-b border-[rgba(255,255,255,0.10)]">
          {subTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`pb-3 px-2 transition-all duration-200 relative text-sm ${
                activeSubTab === tab.id ? 'text-[#FF3B00]' : 'text-[rgba(242,242,242,0.72)] hover:text-[#F2F2F2]'
              }`}
            >
              {tab.label}
              {activeSubTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3B00]" />}
            </button>
          ))}
        </div>

        {/* Filters */}
        <GlassCard className="p-6 mb-8">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Группа</label>
              <select
                className="w-full px-4 py-2 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
                value={selectedGroupId ?? ''}
                onChange={(e) => setSelectedGroupId(Number(e.target.value))}
              >
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Период с</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} icon={<Calendar size={18} />} />
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Период по</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} icon={<Calendar size={18} />} />
            </div>
          </div>

          {/* Export */}
          {selectedGroupId && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => attendanceApi.exportExcel({ group_id: selectedGroupId, date_from: dateFrom, date_to: dateTo })}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-[rgba(242,242,242,0.72)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.3)] transition-all"
              >
                <Download size={14} /> Скачать Excel
              </button>
              <button
                onClick={() => attendanceApi.exportCsv({ group_id: selectedGroupId, date_from: dateFrom, date_to: dateTo })}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-[rgba(242,242,242,0.72)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.3)] transition-all"
              >
                <Download size={14} /> Скачать CSV
              </button>
            </div>
          )}
        </GlassCard>

        {isLoading ? (
          <div className="text-center py-20 text-[rgba(242,242,242,0.5)]">Загрузка...</div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              {/* Attendance rate */}
              <GlassCard className="p-6 relative">
                <button className="absolute top-4 right-4 text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2]"><Maximize2 size={16} /></button>
                <h3 className="text-[#F2F2F2] mb-4">Общая статистика</h3>
                <div className="flex items-center justify-center mb-4">
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie data={attendanceData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value" stroke="none">
                        {attendanceData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-center mb-4">
                  <div className="text-4xl text-[#F2F2F2] mb-1">{stats.attendance_rate}%</div>
                  <div className="text-sm text-[rgba(242,242,242,0.72)]">посещаемость</div>
                </div>
                <div className="space-y-2">
                  {attendanceData.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[rgba(242,242,242,0.72)]">{item.name}</span>
                      </div>
                      <span className="text-[#F2F2F2]">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Status breakdown */}
              <GlassCard className="p-6 relative">
                <button className="absolute top-4 right-4 text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2]"><Maximize2 size={16} /></button>
                <h3 className="text-[#F2F2F2] mb-4">Статусы посещаемости</h3>
                <div className="flex items-center justify-center mb-4">
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value" stroke="none">
                        {statusData.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2">
                  {statusData.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[rgba(242,242,242,0.72)]">{item.name}</span>
                      </div>
                      <span className="text-[#F2F2F2]">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Totals */}
              <GlassCard className="p-6 relative">
                <button className="absolute top-4 right-4 text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2]"><Maximize2 size={16} /></button>
                <h3 className="text-[#F2F2F2] mb-4">Итого записей</h3>
                <div className="text-center mb-6">
                  <div className="text-4xl text-[#F2F2F2] mb-1">{stats.attended_classes}</div>
                  <div className="text-sm text-[rgba(242,242,242,0.72)]">из {stats.total_classes} отметок</div>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Присутствовал', count: sb.present, color: '#7C5CFF' },
                    { label: 'Болел', count: sb.sick, color: '#FFB020' },
                    { label: 'Уважительная', count: sb.excused, color: '#34C3D6' },
                    { label: 'Прогул', count: sb.absent, color: '#FF6B6B' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[rgba(242,242,242,0.72)]">{item.label}</span>
                      </div>
                      <span className="text-[#F2F2F2]">{item.count}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Line chart */}
            <GlassCard className="p-6 mb-8 relative">
              <button className="absolute top-4 right-4 text-[rgba(242,242,242,0.5)] hover:text-[#F2F2F2]"><Maximize2 size={16} /></button>
              <h3 className="text-[#F2F2F2] mb-6">График посещаемости по датам</h3>
              <div className="flex gap-4 mb-4">
                <div className="flex items-center gap-2"><div className="w-4 h-1 bg-[#7C5CFF]" /><span className="text-sm text-[rgba(242,242,242,0.72)]">Присутствовали</span></div>
                <div className="flex items-center gap-2"><div className="w-4 h-1 bg-[#FF6B6B]" /><span className="text-sm text-[rgba(242,242,242,0.72)]">Отсутствовали</span></div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="rgba(242,242,242,0.5)" tick={{ fill: 'rgba(242,242,242,0.72)', fontSize: 12 }} />
                  <YAxis stroke="rgba(242,242,242,0.5)" tick={{ fill: 'rgba(242,242,242,0.72)', fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#F2F2F2', fontSize: '14px' }} />
                  <Line type="monotone" dataKey="present" stroke="#7C5CFF" strokeWidth={3} dot={{ fill: '#7C5CFF', r: 5 }} activeDot={{ r: 7 }} name="Присутствовали" />
                  <Line type="monotone" dataKey="absent" stroke="#FF6B6B" strokeWidth={3} dot={{ fill: '#FF6B6B', r: 5 }} activeDot={{ r: 7 }} name="Отсутствовали" />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>

            {/* Table */}
            <GlassCard className="p-6">
              <h3 className="text-[#F2F2F2] mb-4">Статистика по датам</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[rgba(255,255,255,0.1)]">
                      {['Дата', 'День недели', 'Присутствовали', 'Отсутствовали', 'Болели', 'Уважительная', 'Всего'].map((h) => (
                        <th key={h} className="text-left py-3 px-4 text-[rgba(242,242,242,0.72)] text-sm">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {by_date.length === 0 && (
                      <tr><td colSpan={7} className="text-center py-8 text-[rgba(242,242,242,0.5)]">Нет данных за выбранный период</td></tr>
                    )}
                    {[...by_date].reverse().map((row, idx) => (
                      <tr key={idx} className="border-b border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                        <td className="py-3 px-4 text-[#F2F2F2]">{row.date.split('-').reverse().join('.')}</td>
                        <td className="py-3 px-4 text-[#F2F2F2]">{row.day_name}</td>
                        <td className="py-3 px-4 text-[#7C5CFF]">{row.present}</td>
                        <td className="py-3 px-4 text-[#FF6B6B]">{row.absent}</td>
                        <td className="py-3 px-4 text-[#FFB020]">{row.sick}</td>
                        <td className="py-3 px-4 text-[#34C3D6]">{row.excused}</td>
                        <td className="py-3 px-4 text-[#F2F2F2]">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </>
        )}

        <Footer />
      </div>
    </div>
  );
}
