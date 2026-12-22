import { UsersActions } from './users.actions';
import { usersReducer } from './users.reducer';
import { AdminUserDetail, AdminUserRecord, initialUsersState } from './users.state';

const user: AdminUserRecord = {
  id: '1',
  email: 'a@b.com',
  phone: null,
  role: 'CLIENT',
  status: 'ACTIVE',
  emailVerified: true,
  phoneVerified: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  quickInfo: {
    fullName: 'Ada Obi',
    avatarUrl: null,
    state: 'Lagos',
    lga: 'Ikeja',
    workerType: null,
    verificationStatus: null,
    hourlyRateKobo: null,
    avgRating: null,
    reviewCount: null,
    isAvailable: null,
    hasProfile: true,
  },
  pendingDocuments: {
    totalCount: 0,
    verifications: [],
    credentials: [],
  },
};

const userDetail: AdminUserDetail = {
  ...user,
  clientProfile: null,
  workerProfile: null,
  verifications: [],
};

describe('usersReducer', () => {
  it('sets status to loading on loadUsers', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsers());
    expect(state.status).toBe('loading');
  });

  it('stores items and derives total from items.length on loadUsersSuccess', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsersSuccess({ items: [user] }));
    expect(state.status).toBe('success');
    expect(state.items).toEqual([user]);
    expect(state.pagination.total).toBe(1);
  });

  it('sets error status and message on loadUsersFailure', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsersFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('tracks detail loading, success, not_found, error, and clear states', () => {
    const loading = usersReducer(initialUsersState, UsersActions.loadUserDetail({ id: '1' }));
    expect(loading.detailStatus).toBe('loading');
    expect(loading.selected).toBeNull();

    const loaded = usersReducer(loading, UsersActions.loadUserDetailSuccess({ user: userDetail }));
    expect(loaded.detailStatus).toBe('success');
    expect(loaded.selected).toEqual(userDetail);

    const notFound = usersReducer(
      loaded,
      UsersActions.loadUserDetailFailure({ error: 'Not found', notFound: true }),
    );
    expect(notFound.detailStatus).toBe('not_found');
    expect(notFound.selected).toBeNull();

    const cleared = usersReducer(loaded, UsersActions.clearSelectedUser());
    expect(cleared.detailStatus).toBe('idle');
    expect(cleared.selected).toBeNull();
  });

  it('merges role, status, and pendingReview filters and sets loading status on setFilters', () => {
    const state = usersReducer(
      initialUsersState,
      UsersActions.setFilters({ filters: { role: 'HW', status: 'PENDING', pendingReview: true } }),
    );
    expect(state.filters).toEqual({ role: 'HW', status: 'PENDING', pendingReview: true });
    expect(state.status).toBe('loading');
  });

  it('sets error status and message on updateStatusFailure', () => {
    const state = usersReducer(initialUsersState, UsersActions.updateStatusFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
