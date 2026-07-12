import { AdminUserRecord } from '../store/users.state';

export interface ListUsersQuery {
  role?: string;
  status?: string;
  search?: string;
  page: number;
  limit: number;
}

export interface ListUsersResponse {
  data: AdminUserRecord[];
  meta: { total: number; page: number; limit: number };
}

export interface UpdateUserStatusRequest {
  status: string;
  reason: string;
}
