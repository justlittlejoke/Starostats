import { useState, useEffect } from 'react';
import { Search, Calendar, Download } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Navigation } from '../components/Navigation';
import { Footer } from '../components/Footer';
import { groupsApi, Group } from '../../api/groups';
import { subjectsApi, Subject } from '../../api/subjects';
import { studentsApi, Student } from '../../api/students';
import { attendanceApi, AttendanceStatus } from '../../api/attendance';

interface AttendancePageProps {
  onLogout: () => void;
  onTabChange?: (tab: string) => void;
  activeTab?: string;
  showSettings?: boolean;
  onSettings?: () => void;
  userRole?: string;
}

const STATUS_COLORS: Record<AttendanceStatus, string> = {
  present: '#7C5CFF',
  sick: '#FFB020',
  excused: '#34C3D6',
  absent: '#FF6B6B',
};

export function AttendancePage({ onLogout, onTabChange, activeTab = 'attendance', showSettings, onSettings, userRole }: AttendancePageProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | null>(null);
  const [reason, setReason] = useState('');

  // Map studentId → their current status for the selected session
  const [markedStatuses, setMarkedStatuses] = useState<Record<number, AttendanceStatus>>({});

  const [isSaving, setIsSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Load groups and subjects on mount
  useEffect(() => {
    groupsApi.list().then((data) => {
      setGroups(data);
      if (data.length > 0) setSelectedGroupId(data[0].id);
    }).catch(console.error);

    subjectsApi.list().then((data) => {
      setSubjects(data);
      if (data.length > 0) setSelectedSubjectId(data[0].id);
    }).catch(console.error);
  }, []);

  // Load students when group changes
  useEffect(() => {
    if (!selectedGroupId) return;
    studentsApi.list(selectedGroupId).then(setStudents).catch(console.error);
    setSelectedStudentId(null);
    setSelectedStatus(null);
    setMarkedStatuses({});
  }, [selectedGroupId]);

  // Load existing attendance for the selected group/subject/date
  useEffect(() => {
    if (!selectedGroupId || !selectedSubjectId || !selectedDate) return;
    attendanceApi.list({
      group_id: selectedGroupId,
      subject_id: selectedSubjectId,
      date: selectedDate,
    }).then((records) => {
      const map: Record<number, AttendanceStatus> = {};
      records.forEach((r) => { map[r.student_id] = r.status; });
      setMarkedStatuses(map);
    }).catch(console.error);
  }, [selectedGroupId, selectedSubjectId, selectedDate]);

  const filteredStudents = students.filter((s) =>
    s.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedStudent = students.find((s) => s.id === selectedStudentId) ?? null;

  const handleSave = async () => {
    if (!selectedStudentId || !selectedStatus || !selectedSubjectId) return;
    setIsSaving(true);
    setSaveMsg(null);
    try {
      await attendanceApi.mark({
        student_id: selectedStudentId,
        subject_id: selectedSubjectId,
        date: selectedDate,
        status: selectedStatus,
        reason: reason || undefined,
      });
      setMarkedStatuses((prev) => ({ ...prev, [selectedStudentId]: selectedStatus }));
      setSaveMsg('Сохранено ✓');
      setTimeout(() => setSaveMsg(null), 2000);
    } catch (err: any) {
      setSaveMsg(err?.response?.data?.detail ?? 'Ошибка сохранения');
    } finally {
      setIsSaving(false);
    }
  };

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
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Дата</label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                icon={<Calendar size={18} />}
              />
            </div>
            <div>
              <label className="block text-[rgba(242,242,242,0.72)] mb-2 text-sm">Предмет</label>
              <select
                className="w-full px-4 py-2 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
                value={selectedSubjectId ?? ''}
                onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              >
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Main content */}
        <div className="grid grid-cols-2 gap-8">
          {/* Students list */}
          <GlassCard className="p-6">
            <Input
              placeholder="Поиск студента"
              icon={<Search size={18} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mb-4"
            />
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {filteredStudents.length === 0 && (
                <p className="text-center text-[rgba(242,242,242,0.5)] py-8">Студенты не найдены</p>
              )}
              {filteredStudents.map((student) => {
                const status = markedStatuses[student.id];
                return (
                  <button
                    key={student.id}
                    onClick={() => {
                      setSelectedStudentId(student.id);
                      setSelectedStatus(status ?? null);
                      setReason('');
                    }}
                    className={`
                      w-full p-4 rounded-2xl transition-all duration-200 text-left
                      ${selectedStudentId === student.id
                        ? 'bg-[rgba(255,59,0,0.1)] border border-[rgba(255,59,0,0.3)] shadow-[0_0_20px_rgba(255,59,0,0.2)]'
                        : 'bg-[rgba(255,255,255,0.03)] border border-transparent hover:bg-[rgba(255,255,255,0.06)]'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: status ? STATUS_COLORS[status] : 'rgba(242,242,242,0.3)' }}
                      />
                      <div className="flex-1">
                        <p className="text-[#F2F2F2]">{student.full_name}</p>
                        <p className="text-sm text-[rgba(242,242,242,0.5)]">
                          {status ? { present: 'Присутствовал', sick: 'Болел', excused: 'Уважительная', absent: 'Прогул' }[status] : 'не отмечен'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Attendance marking */}
          <GlassCard className="p-6">
            {selectedStudent ? (
              <>
                <div className="mb-6">
                  <h3 className="text-2xl text-[#F2F2F2] mb-2">{selectedStudent.full_name}</h3>
                  <p className="text-[rgba(242,242,242,0.72)]">Группа: {selectedStudent.group_name}</p>
                </div>

                <h4 className="text-[#F2F2F2] mb-4">Отметить посещение:</h4>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {(['present', 'sick', 'excused', 'absent'] as AttendanceStatus[]).map((status) => (
                    <Button
                      key={status}
                      variant={status}
                      selected={selectedStatus === status}
                      onClick={() => setSelectedStatus(status)}
                      className="w-full"
                    >
                      {{ present: 'Присутствовал', sick: 'Болел', excused: 'По уважительной причине', absent: 'Прогул' }[status]}
                    </Button>
                  ))}
                </div>

                <div className="mb-6">
                  <label className="block text-[#F2F2F2] mb-2">Причина отсутствия (если необходимо)</label>
                  <textarea
                    className="w-full px-6 py-3 rounded-3xl bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] placeholder:text-[rgba(242,242,242,0.5)] backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)] min-h-[100px] resize-none"
                    placeholder="Введите причину..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>

                {saveMsg && (
                  <div className={`mb-4 px-4 py-2 rounded-full text-sm text-center ${
                    saveMsg.includes('✓')
                      ? 'bg-[rgba(124,92,255,0.15)] text-[#7C5CFF]'
                      : 'bg-[rgba(255,59,0,0.1)] text-[#FF3B00]'
                  }`}>
                    {saveMsg}
                  </div>
                )}

                <Button
                  variant="primary"
                  className="w-full"
                  disabled={!selectedStatus || isSaving}
                  onClick={handleSave}
                >
                  {isSaving ? 'Сохранение...' : 'Сохранить'}
                </Button>

                {/* Export buttons */}
                {selectedGroupId && (
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => attendanceApi.exportExcel({ group_id: selectedGroupId! })}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-[rgba(242,242,242,0.72)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.3)] transition-all"
                    >
                      <Download size={14} /> Excel
                    </button>
                    <button
                      onClick={() => attendanceApi.exportCsv({ group_id: selectedGroupId! })}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-[rgba(242,242,242,0.72)] border border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.3)] transition-all"
                    >
                      <Download size={14} /> CSV
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[300px]">
                <p className="text-[rgba(242,242,242,0.5)]">Выберите студента из списка</p>
              </div>
            )}
          </GlassCard>
        </div>

        <Footer />
      </div>
    </div>
  );
}
