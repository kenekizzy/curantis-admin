export type UserRole = 'CLIENT' | 'HW' | 'HS' | 'ADMIN';
export type UserAccountStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
export type WorkerType = 'HW' | 'HS';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
export type CredentialStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';

export interface AdminUserVerification {
  id: string;
  nin: string | null;
  idDocUrl: string | null;
  selfieUrl: string | null;
  status: VerificationStatus;
  adminNote: string | null;
  createdAt: string;
}

export interface AdminUserCredential {
  id: string;
  title: string;
  issuingBody: string;
  licenceNumber: string | null;
  documentUrl: string;
  expiresAt: string | null;
  status: CredentialStatus;
  adminNote: string | null;
  createdAt: string;
}

export interface AdminUserQuickInfo {
  fullName: string | null;
  avatarUrl: string | null;
  state: string | null;
  lga: string | null;
  workerType: WorkerType | null;
  verificationStatus: VerificationStatus | null;
  hourlyRateKobo: string | number | null;
  avgRating: string | number | null;
  reviewCount: number | null;
  isAvailable: boolean | null;
  hasProfile: boolean;
}

export interface AdminUserPendingDocuments {
  totalCount: number;
  verifications: AdminUserVerification[];
  credentials: AdminUserCredential[];
}

export interface AdminClientProfile {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  state: string;
  lga: string;
  careRecipientName: string | null;
  careRecipientAge: number | null;
  careRecipientRel: string | null;
  careNeedsSummary: string | null;
  emergencyName: string;
  emergencyPhone: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminWorkerProfile {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  workerType: WorkerType;
  yearsExperience: number | null;
  institution: string | null;
  gradYear: number | null;
  fieldOfStudy: string | null;
  hourlyRateKobo: string | number;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  isAvailable: boolean;
  verificationStatus: VerificationStatus;
  avgRating: string | number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
  credentials: AdminUserCredential[];
}

// A row from GET /api/v1/admin/users (ordered newest first, capped at 100).
export interface AdminUserRecord {
  id: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  status: UserAccountStatus;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  quickInfo: AdminUserQuickInfo;
  pendingDocuments: AdminUserPendingDocuments;
}

// Full single-user record from GET /api/v1/admin/users/:id.
export interface AdminUserDetail extends AdminUserRecord {
  clientProfile: AdminClientProfile | null;
  workerProfile: AdminWorkerProfile | null;
  verifications: AdminUserVerification[];
}

export interface UsersFilters {
  role?: UserRole;
  status?: UserAccountStatus;
  pendingReview?: boolean;
}

export interface UsersPagination {
  total: number;
}

export type UsersLoadStatus = 'idle' | 'loading' | 'success' | 'error';
export type UserDetailLoadStatus = 'idle' | 'loading' | 'success' | 'error' | 'not_found';

export interface UsersState {
  items: AdminUserRecord[];
  selected: AdminUserDetail | null;
  detailStatus: UserDetailLoadStatus;
  detailError: string | null;
  filters: UsersFilters;
  pagination: UsersPagination;
  status: UsersLoadStatus;
  error: string | null;
}

export const initialUsersState: UsersState = {
  items: [],
  selected: null,
  detailStatus: 'idle',
  detailError: null,
  filters: {},
  pagination: { total: 0 },
  status: 'idle',
  error: null,
};
