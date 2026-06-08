import { apiClient, saveAuth, clearAuth } from './client';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  role: 'superadmin' | 'starosta' | 'student' | 'support';
  username: string;
  user_id: number;
}

export interface MeResponse {
  id: number;
  username: string;
  role: 'superadmin' | 'starosta' | 'student' | 'support';
  student_id: number | null;
}

export const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', { username, password });
    saveAuth(data.access_token, {
      id: data.user_id,
      username: data.username,
      role: data.role,
    });
    return data;
  },

  me: async (): Promise<MeResponse> => {
    const { data } = await apiClient.get<MeResponse>('/auth/me');
    return data;
  },

  logout: () => {
    clearAuth();
  },
};
