import { apiClient } from './client';

export interface Student {
  id: number;
  full_name: string;
  group_id: number;
  group_name: string | null;
}

export const studentsApi = {
  list: async (groupId?: number): Promise<Student[]> => {
    const { data } = await apiClient.get<Student[]>('/students', {
      params: groupId ? { group_id: groupId } : {},
    });
    return data;
  },

  me: async (): Promise<Student> => {
    const { data } = await apiClient.get<Student>('/students/me');
    return data;
  },

  create: async (payload: { full_name: string; group_id: number; user_id?: number }): Promise<Student> => {
    const { data } = await apiClient.post<Student>('/students', payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/students/${id}`);
  },
};
