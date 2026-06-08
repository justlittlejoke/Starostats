import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Input } from '../components/Input';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { attendanceApi, AttendanceRecord } from '../../api/attendance';

interface StudentPageProps {
  onLogout: () => void;
}

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  present: { label: 'Присутствовал', color: '#7C5CFF' },
  sick: { label: 'Болел', color: '#FFB020' },
  excused: { label: 'По уважительной', color: '#34C3D6' },
  absent: { label: 'Прогул', color: '#FF6B6B' },
};

export function StudentPage({ onLogout }: StudentPageProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);

  const DAY_NAMES = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

  useEffect(() => {
    setIsLoading(true);
    attendanceApi.myAttendance({ date_from: dateFrom, date_to: dateTo })
      .then(setRecords)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [dateFrom, dateTo]);

  const totalClasses = records.length;
  const presentCount = records.filter((r) => r.status === 'present').length;
  const attendanceRate = totalClasses > 0 ? Math.round(presentCount / totalClasses * 100) : 0;

  const breakdown = {
    sick: records.filter((r) => r.status === 'sick').length,
    excused: records.filter((r) => r.status === 'excused').length,
    absent: records.filter((r) => r.status === 'absent').length,
  };

  const rateLabel = attendanceRate >= 80 ? 'отлично' : attendanceRate >= 60 ? 'хорошо' : 'низкая';
  const rateColor = attendanceRate >= 80 ? '#7C5CFF' : attendanceRate >= 60 ? '#FFB020' : '#FF6B6B';

  return (
    <div className="min-h-screen px-8 py-8">
      <div className="max-w-7xl mx-auto">
        <Navigation onLogout={onLogout} />

        {/* Filters */}
        <GlassCard className="p-6 mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Период с</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} icon={<Calendar size={18} />} />
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Период по</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} icon={<Calendar size={18} />} />
            </div>
          </div>
        </GlassCard>

        {isLoading ? (
          <div className="text-center py-20 text-[rgba(242,242,242,0.5)]">Загрузка...</div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <GlassCard className="p-6">
                <h3 className="text-[rgba(242,242,242,0.72)] mb-2 text-sm">Посещаемость</h3>
                <div className="text-4xl text-[#F2F2F2] mb-1">{attendanceRate}%</div>
                <div className="text-sm" style={{ color: rateColor }}>{rateLabel}</div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-[rgba(242,242,242,0.72)] mb-2 text-sm">Посещено</h3>
                <div className="text-4xl text-[#F2F2F2] mb-1">{presentCount}/{totalClasses}</div>
                <div className="text-sm text-[rgba(242,242,242,0.72)]">пар</div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="text-[rgba(242,242,242,0.72)] mb-2 text-sm">Всего пропусков</h3>
                <div className="text-4xl text-[#F2F2F2] mb-4">{breakdown.sick + breakdown.excused + breakdown.absent}</div>
                <div className="space-y-1 text-sm">
                  {[
                    { label: 'Болел', count: breakdown.sick, color: '#FFB020' },
                    { label: 'Уважительная', count: breakdown.excused, color: '#34C3D6' },
                    { label: 'Прогул', count: breakdown.absent, color: '#FF6B6B' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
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

            {/* Table */}
            <GlassCard className="p-6">
              <h3 className="text-[#F2F2F2] mb-4">Посещаемость по датам</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[rgba(255,255,255,0.1)]">
                      {['Дата', 'День недели', 'Предмет', 'Статус'].map((h) => (
                        <th key={h} className="text-left py-3 px-4 text-[rgba(242,242,242,0.72)] text-sm">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 && (
                      <tr><td colSpan={4} className="text-center py-8 text-[rgba(242,242,242,0.5)]">Нет данных за выбранный период</td></tr>
                    )}
                    {records.map((row) => {
                      const d = new Date(row.date);
                      const statusInfo = STATUS_MAP[row.status] ?? { label: row.status, color: '#F2F2F2' };
                      return (
                        <tr key={row.id} className="border-b border-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.02)] transition-colors">
                          <td className="py-3 px-4 text-[#F2F2F2]">{row.date.split('-').reverse().join('.')}</td>
                          <td className="py-3 px-4 text-[#F2F2F2]">{DAY_NAMES[d.getDay()]}</td>
                          <td className="py-3 px-4 text-[#F2F2F2]">{row.subject_name}</td>
                          <td className="py-3 px-4">
                            <span
                              className="px-3 py-1 rounded-full text-sm"
                              style={{ backgroundColor: `${statusInfo.color}20`, color: statusInfo.color }}
                            >
                              {statusInfo.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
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
