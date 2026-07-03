import { AdminUser } from './auth.state';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AdminUser;
  accessToken: string;
}

export interface RefreshResponse {
  accessToken: string;
}
