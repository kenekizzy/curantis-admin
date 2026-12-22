import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminUserDetail, AdminUserRecord, UsersFilters } from './users.state';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': emptyProps(),
    'Load Users Success': props<{ items: AdminUserRecord[] }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Load User Detail': props<{ id: string }>(),
    'Load User Detail Success': props<{ user: AdminUserDetail }>(),
    'Load User Detail Failure': props<{ error: string; notFound?: boolean }>(),
    'Clear Selected User': emptyProps(),
    'Set Filters': props<{ filters: Partial<UsersFilters> }>(),
    'Update Status': props<{ id: string; status: string; reason: string }>(),
    'Update Status Success': props<{ id: string; status: string }>(),
    'Update Status Failure': props<{ error: string }>(),
  },
});
