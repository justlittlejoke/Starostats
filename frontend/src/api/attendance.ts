import { apiClient } from './client';

export type AttendanceStatus = 'present' | 'sick' | 'excused' | 'absent';

export interface AttendanceRecord {
  id: number;
  student_id: number;
  student_name: string | null;
  subject_id: number;
  subject_name: string | null;
  date: string;
  status: AttendanceStatus;
  reason: string | null;
}

export interface AttendanceStatEntry {
  date: string;
  day_name: string;
  present: number;
  sick: number;
  excused: number;
  absent: number;
  total: number;
}

export interface AttendanceStats {
  attendance_rate: number;
  total_classes: number;
  attended_classes: number;
  status_breakdown: {
    present: number;
    sick: number;
    excused: number;
    absent: number;
  };
  by_date: AttendanceStatEntry[];
}

export const attendanceApi = {
  mark: async (payload: {
    student_id: number;
    subject_id: number;
    date: string;
    status: AttendanceStatus;
    reason?: string;
  }): Promise<AttendanceRecord> => {
    const { data } = await apiClient.post<AttendanceRecord>('/attendance', payload);
    return data;
  },

  list: async (params: {
    group_id?: number;
    subject_id?: number;
    date?: string;
  }): Promise<AttendanceRecord[]> => {
    const { data } = await apiClient.get<AttendanceRecord[]>('/attendance', { params });
    return data;
  },

  myAttendance: async (params: {
    date_from?: string;
    date_to?: string;
    subject_id?: number;
  }): Promise<AttendanceRecord[]> => {
    const { data } = await apiClient.get<AttendanceRecord[]>('/attendance/my', { params });
    return data;
  },

  statistics: async (params: {
    group_id: number;
    date_from?: string;
    date_to?: string;
    subject_id?: number;
  }): Promise<AttendanceStats> => {
    const { data } = await apiClient.get<AttendanceStats>('/attendance/statistics', { params });
    return data;
  },

  exportExcel: (params: { group_id: number; date_from?: string; date_to?: string; subject_id?: number }) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v !== undefined && query.append(k, String(v)));
    window.open(`http://localhost:8000/api/attendance/export/excel?${query}`, '_blank');
  },

  exportCsv: (params: { group_id: number; date_from?: string; date_to?: string; subject_id?: number }) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v !== undefined && query.append(k, String(v)));
    window.open(`http://localhost:8000/api/attendance/export/csv?${query}`, '_blank');
  },
};
