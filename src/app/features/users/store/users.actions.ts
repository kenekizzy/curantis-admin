import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminUserRecord, UsersFilters } from './users.state';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': emptyProps(),
    'Load Users Success': props<{ items: AdminUserRecord[]; total: number }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Select User': props<{ id: string }>(),
    'Set Filters': props<{ filters: Partial<UsersFilters> }>(),
    'Set Page': props<{ page: number }>(),
    'Update Status': props<{ id: string; status: string; reason: string }>(),
    'Update Status Success': props<{ id: string; status: string }>(),
    'Update Status Failure': props<{ error: string }>(),
  },
});
