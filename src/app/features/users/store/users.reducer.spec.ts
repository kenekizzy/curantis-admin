import { UsersActions } from './users.actions';
import { usersReducer } from './users.reducer';
import { AdminUserRecord, initialUsersState } from './users.state';

const user: AdminUserRecord = {
  id: '1',
  email: 'a@b.com',
  phone: null,
  role: 'CLIENT',
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('usersReducer', () => {
  it('sets status to loading on loadUsers', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsers());
    expect(state.status).toBe('loading');
  });

  it('stores items and total on loadUsersSuccess', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsersSuccess({ items: [user], total: 1 }));
    expect(state.status).toBe('success');
    expect(state.items).toEqual([user]);
    expect(state.pagination.total).toBe(1);
  });

  it('sets error status and message on loadUsersFailure', () => {
    const state = usersReducer(initialUsersState, UsersActions.loadUsersFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('sets selected from the matching item on selectUser', () => {
    const loaded = usersReducer(initialUsersState, UsersActions.loadUsersSuccess({ items: [user], total: 1 }));
    const state = usersReducer(loaded, UsersActions.selectUser({ id: '1' }));
    expect(state.selected).toEqual(user);
  });

  it('sets selected to null when selectUser does not match any item', () => {
    const loaded = usersReducer(initialUsersState, UsersActions.loadUsersSuccess({ items: [user], total: 1 }));
    const state = usersReducer(loaded, UsersActions.selectUser({ id: 'missing' }));
    expect(state.selected).toBeNull();
  });

  it('merges filters and resets pagination to page 1 on setFilters', () => {
    const paged = { ...initialUsersState, pagination: { ...initialUsersState.pagination, page: 3 } };
    const state = usersReducer(paged, UsersActions.setFilters({ filters: { role: 'HW' } }));
    expect(state.filters.role).toBe('HW');
    expect(state.pagination.page).toBe(1);
  });

  it('updates the page on setPage', () => {
    const state = usersReducer(initialUsersState, UsersActions.setPage({ page: 2 }));
    expect(state.pagination.page).toBe(2);
  });

  it('sets error status and message on updateStatusFailure', () => {
    const state = usersReducer(initialUsersState, UsersActions.updateStatusFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
