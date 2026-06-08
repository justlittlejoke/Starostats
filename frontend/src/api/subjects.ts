import { apiClient } from './client';

export interface Subject {
  id: number;
  name: string;
}

export const subjectsApi = {
  list: async (): Promise<Subject[]> => {
    const { data } = await apiClient.get<Subject[]>('/subjects');
    return data;
  },

  create: async (name: string): Promise<Subject> => {
    const { data } = await apiClient.post<Subject>('/subjects', { name });
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/subjects/${id}`);
  },
};
