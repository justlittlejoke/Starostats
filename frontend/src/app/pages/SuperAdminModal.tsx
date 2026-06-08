import { useState, useEffect } from 'react';
import { Settings, Trash2, Plus } from 'lucide-react';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { GlassCard } from '../components/GlassCard';
import { groupsApi, Group } from '../../api/groups';
import { studentsApi, Student } from '../../api/students';
import { subjectsApi, Subject } from '../../api/subjects';
import { usersApi, assignmentsApi, User, Assignment, UserRole } from '../../api/users';

interface SuperAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SuperAdminModal({ isOpen, onClose }: SuperAdminModalProps) {
  const [activeTab, setActiveTab] = useState('groups');

  const tabs = [
    { id: 'groups', label: 'Группы' },
    { id: 'students', label: 'Студенты' },
    { id: 'subjects', label: 'Предметы' },
    { id: 'assignments', label: 'Назначения' },
    { id: 'users', label: 'Пользователи' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="text-[#FF3B00]" size={28} />
        <h2 className="text-2xl text-[#F2F2F2]">Настройки суперадмина</h2>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-[rgba(255,255,255,0.1)] overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 px-2 transition-all duration-200 relative whitespace-nowrap text-sm ${
              activeTab === tab.id ? 'text-[#FF3B00]' : 'text-[rgba(242,242,242,0.72)] hover:text-[#F2F2F2]'
            }`}
          >
            {tab.label}
            {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3B00]" />}
          </button>
        ))}
      </div>

      <div className="max-h-[500px] overflow-y-auto pr-2">
        {activeTab === 'groups' && <GroupsTab />}
        {activeTab === 'students' && <StudentsTab />}
        {activeTab === 'subjects' && <SubjectsTab />}
        {activeTab === 'assignments' && <AssignmentsTab />}
        {activeTab === 'users' && <UsersTab />}
      </div>
    </Modal>
  );
}

// ─── Groups Tab ───────────────────────────────────────────────────────────────
function GroupsTab() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = () => groupsApi.list().then(setGroups).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      await groupsApi.create(newName.trim());
      setNewName('');
      setError(null);
      load();
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Ошибка');
    }
  };

  const handleDelete = async (id: number) => {
    await groupsApi.delete(id).catch(console.error);
    load();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[#F2F2F2] mb-4">Управление группами</h3>
      <div className="flex gap-3">
        <Input
          placeholder="Название группы"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Button variant="primary" onClick={handleCreate} className="flex-shrink-0 px-5">
          <Plus size={16} />
        </Button>
      </div>
      {error && <p className="text-[#FF3B00] text-sm">{error}</p>}
      <div className="space-y-2 mt-4">
        {groups.map((g) => (
          <div key={g.id} className="flex items-center justify-between p-3 rounded-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)]">
            <span className="text-[#F2F2F2] pl-3">{g.name}</span>
            <Button variant="danger" className="text-sm px-4 py-2" onClick={() => handleDelete(g.id)}>
              Удалить
            </Button>
          </div>
        ))}
        {groups.length === 0 && <p className="text-[rgba(242,242,242,0.5)] text-sm text-center py-4">Группы не найдены</p>}
      </div>
    </div>
  );
}

// ─── Students Tab ─────────────────────────────────────────────────────────────
function StudentsTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [newName, setNewName] = useState('');
  const [newGroupId, setNewGroupId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => studentsApi.list().then(setStudents).catch(console.error);

  useEffect(() => {
    load();
    groupsApi.list().then((data) => {
      setGroups(data);
      if (data.length > 0) setNewGroupId(data[0].id);
    }).catch(console.error);
  }, []);

  const handleCreate = async () => {
    if (!newName.trim() || !newGroupId) return;
    try {
      await studentsApi.create({ full_name: newName.trim(), group_id: newGroupId });
      setNewName('');
      setError(null);
      load();
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Ошибка');
    }
  };

  const handleDelete = async (id: number) => {
    await studentsApi.delete(id).catch(console.error);
    load();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[#F2F2F2] mb-4">Управление студентами</h3>
      <Input
        placeholder="ФИО студента"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
      />
      <select
        className="w-full px-6 py-3 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
        value={newGroupId ?? ''}
        onChange={(e) => setNewGroupId(Number(e.target.value))}
      >
        {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <Button variant="primary" className="w-full" onClick={handleCreate}>
        Добавить студента
      </Button>
      {error && <p className="text-[#FF3B00] text-sm">{error}</p>}
      <div className="space-y-2 mt-4">
        {students.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)]">
            <div className="pl-3">
              <p className="text-[#F2F2F2] text-sm">{s.full_name}</p>
              <p className="text-xs text-[rgba(242,242,242,0.5)]">{s.group_name}</p>
            </div>
            <button onClick={() => handleDelete(s.id)} className="text-[rgba(242,242,242,0.5)] hover:text-[#FF3B00] pr-2">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {students.length === 0 && <p className="text-[rgba(242,242,242,0.5)] text-sm text-center py-4">Студенты не найдены</p>}
      </div>
    </div>
  );
}

// ─── Subjects Tab ─────────────────────────────────────────────────────────────
function SubjectsTab() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = () => subjectsApi.list().then(setSubjects).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      await subjectsApi.create(newName.trim());
      setNewName('');
      setError(null);
      load();
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Ошибка');
    }
  };

  const handleDelete = async (id: number) => {
    await subjectsApi.delete(id).catch(console.error);
    load();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[#F2F2F2] mb-4">Управление предметами</h3>
      <div className="flex gap-3">
        <Input
          placeholder="Название предмета"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />
        <Button variant="primary" onClick={handleCreate} className="flex-shrink-0 px-5">
          <Plus size={16} />
        </Button>
      </div>
      {error && <p className="text-[#FF3B00] text-sm">{error}</p>}
      <div className="space-y-2 mt-4">
        {subjects.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-3 rounded-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)]">
            <span className="text-[#F2F2F2] pl-3">{s.name}</span>
            <button onClick={() => handleDelete(s.id)} className="text-[rgba(242,242,242,0.5)] hover:text-[#FF3B00] pr-2">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {subjects.length === 0 && <p className="text-[rgba(242,242,242,0.5)] text-sm text-center py-4">Предметы не найдены</p>}
      </div>
    </div>
  );
}

// ─── Assignments Tab ──────────────────────────────────────────────────────────
function AssignmentsTab() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selUserId, setSelUserId] = useState<number | null>(null);
  const [selGroupId, setSelGroupId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => assignmentsApi.list().then(setAssignments).catch(console.error);

  useEffect(() => {
    load();
    usersApi.list().then((data) => {
      const starostas = data.filter((u) => u.role === 'starosta');
      setUsers(starostas);
      if (starostas.length > 0) setSelUserId(starostas[0].id);
    }).catch(console.error);
    groupsApi.list().then((data) => {
      setGroups(data);
      if (data.length > 0) setSelGroupId(data[0].id);
    }).catch(console.error);
  }, []);

  const handleCreate = async () => {
    if (!selUserId || !selGroupId) return;
    try {
      await assignmentsApi.create(selUserId, selGroupId);
      setError(null);
      load();
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Ошибка');
    }
  };

  const handleDelete = async (userId: number, groupId: number) => {
    await assignmentsApi.delete(userId, groupId).catch(console.error);
    load();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[#F2F2F2] mb-4">Назначение старост на группы</h3>
      <select
        className="w-full px-6 py-3 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
        value={selUserId ?? ''}
        onChange={(e) => setSelUserId(Number(e.target.value))}
      >
        {users.length === 0 && <option>Нет старост</option>}
        {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
      </select>
      <select
        className="w-full px-6 py-3 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
        value={selGroupId ?? ''}
        onChange={(e) => setSelGroupId(Number(e.target.value))}
      >
        {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <Button variant="primary" className="w-full" onClick={handleCreate}>Назначить</Button>
      {error && <p className="text-[#FF3B00] text-sm">{error}</p>}
      <div className="space-y-2 mt-4">
        {assignments.map((a, idx) => (
          <div key={idx} className="flex items-center justify-between p-3 rounded-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)]">
            <span className="text-[#F2F2F2] pl-3">{a.username} → {a.group_name}</span>
            <button onClick={() => handleDelete(a.user_id, a.group_id)} className="text-[rgba(242,242,242,0.5)] hover:text-[#FF3B00] pr-2">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {assignments.length === 0 && <p className="text-[rgba(242,242,242,0.5)] text-sm text-center py-4">Назначения не найдены</p>}
      </div>
    </div>
  );
}

// ─── Users Tab ────────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('starosta');
  const [error, setError] = useState<string | null>(null);

  const ROLE_LABELS: Record<UserRole, string> = {
    superadmin: 'Суперадмин',
    starosta: 'Староста',
    student: 'Студент',
    support: 'Служба поддержки',
  };

  const load = () => usersApi.list().then(setUsers).catch(console.error);
  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!newUsername.trim() || !newPassword.trim()) return;
    try {
      await usersApi.create({ username: newUsername.trim(), password: newPassword.trim(), role: newRole });
      setNewUsername('');
      setNewPassword('');
      setError(null);
      load();
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? 'Ошибка');
    }
  };

  const handleDelete = async (id: number) => {
    await usersApi.delete(id).catch(console.error);
    load();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-[#F2F2F2] mb-4">Управление пользователями</h3>
      <Input
        placeholder="Имя пользователя"
        value={newUsername}
        onChange={(e) => setNewUsername(e.target.value)}
      />
      <Input
        type="password"
        placeholder="Пароль"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <select
        className="w-full px-6 py-3 rounded-full bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] text-[#F2F2F2] focus:outline-none focus:ring-2 focus:ring-[rgba(255,59,0,0.5)]"
        value={newRole}
        onChange={(e) => setNewRole(e.target.value as UserRole)}
      >
        {Object.entries(ROLE_LABELS).map(([val, label]) => (
          <option key={val} value={val}>{label}</option>
        ))}
      </select>
      <Button variant="primary" className="w-full" onClick={handleCreate}>
        Добавить пользователя
      </Button>
      {error && <p className="text-[#FF3B00] text-sm">{error}</p>}
      <div className="space-y-2 mt-4">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.1)]">
            <div className="pl-3">
              <p className="text-[#F2F2F2]">{u.username}</p>
              <p className="text-sm text-[rgba(242,242,242,0.5)]">{ROLE_LABELS[u.role]}</p>
            </div>
            <Button variant="danger" className="text-sm px-4 py-1" onClick={() => handleDelete(u.id)}>
              Удалить
            </Button>
          </div>
        ))}
        {users.length === 0 && <p className="text-[rgba(242,242,242,0.5)] text-sm text-center py-4">Пользователи не найдены</p>}
      </div>
    </div>
  );
}
