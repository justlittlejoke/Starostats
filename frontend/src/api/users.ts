import { apiClient } from './client';

export type UserRole = 'superadmin' | 'starosta' | 'student' | 'support';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  created_at: string;
}

export interface Assignment {
  user_id: number;
  username: string | null;
  group_id: number;
  group_name: string | null;
}

export const usersApi = {
  list: async (): Promise<User[]> => {
    const { data } = await apiClient.get<User[]>('/users');
    return data;
  },

  create: async (payload: { username: string; password: string; role: UserRole }): Promise<User> => {
    const { data } = await apiClient.post<User>('/users', payload);
    return data;
  },

  update: async (id: number, payload: { password?: string; role?: UserRole }): Promise<User> => {
    const { data } = await apiClient.put<User>(`/users/${id}`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};

export const assignmentsApi = {
  list: async (): Promise<Assignment[]> => {
    const { data } = await apiClient.get<Assignment[]>('/assignments');
    return data;
  },

  create: async (userId: number, groupId: number): Promise<Assignment> => {
    const { data } = await apiClient.post<Assignment>('/assignments', {
      user_id: userId,
      group_id: groupId,
    });
    return data;
  },

  delete: async (userId: number, groupId: number): Promise<void> => {
    await apiClient.delete('/assignments', { params: { user_id: userId, group_id: groupId } });
  },
};
