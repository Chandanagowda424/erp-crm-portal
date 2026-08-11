import client from './client';

export interface LoginResponse {
  token: string;
  user: {
    userId: string;
    email: string;
    role: string;
    name: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    client.post<LoginResponse>('/auth/login', { email, password }),

  getProfile: () =>
    client.get<UserProfile>('/auth/me'),
};
