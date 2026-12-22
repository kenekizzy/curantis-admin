import { AdminUserDetail, AdminUserRecord, UserAccountStatus, UserRole } from '../store/users.state';

// Optional query params supported by GET /api/v1/admin/users.
export interface ListUsersQuery {
  role?: UserRole;
  status?: UserAccountStatus;
  pendingReview?: boolean;
}

// Backend may return a raw payload or a NestJS TransformInterceptor envelope
// `{ success: true, data: T }`. UsersService normalizes both.
export type ListUsersApiResponse = AdminUserRecord[] | { success?: boolean; data: AdminUserRecord[] };
export type UserDetailApiResponse = AdminUserDetail | { success?: boolean; data: AdminUserDetail };

// Body for PATCH /api/v1/admin/users/:id/status.
export interface UpdateUserStatusRequest {
  status: string;
  reason: string;
}
