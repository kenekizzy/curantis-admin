import { AdminUser } from './auth.state';

// Request/response DTOs for the auth API surface. Kept separate from AuthState
// so the wire format can change independently of what the store actually needs.

// Body for POST /auth/login.
export interface LoginRequest {
  email: string;
  password: string;
}

// Response for POST /auth/login — the access token is kept in memory only (NgRx
// state), never persisted to localStorage, to limit XSS token-theft exposure.
export interface LoginResponse {
  user: AdminUser;
  accessToken: string;
}

// Response for POST /auth/refresh — the refresh token itself is expected to live
// in an HttpOnly cookie, so it never appears in this DTO.
export interface RefreshResponse {
  accessToken: string;
}
