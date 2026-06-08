import { apiClient } from './client';

export interface Group {
  id: number;
  name: string;
}

export const groupsApi = {
  list: async (): Promise<Group[]> => {
    const { data } = await apiClient.get<Group[]>('/groups');
    return data;
  },

  create: async (name: string): Promise<Group> => {
    const { data } = await apiClient.post<Group>('/groups', { name });
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/groups/${id}`);
  },
};
