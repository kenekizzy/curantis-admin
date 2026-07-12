export interface AdminUserRecord {
  id: string;
  email: string | null;
  phone: string | null;
  role: 'CLIENT' | 'HW' | 'HS' | 'ADMIN';
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  createdAt: string;
}

export interface UsersFilters {
  role?: string;
  status?: string;
  search?: string;
}

export interface UsersPagination {
  page: number;
  total: number;
  limit: number;
}

export interface UsersState {
  items: AdminUserRecord[];
  selected: AdminUserRecord | null;
  filters: UsersFilters;
  pagination: UsersPagination;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialUsersState: UsersState = {
  items: [],
  selected: null,
  filters: {},
  pagination: { page: 1, total: 0, limit: 20 },
  status: 'idle',
  error: null,
};
