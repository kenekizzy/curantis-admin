import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AdminReport } from './reports.state';

// Loading the report queue and updating one report's status/outcome.
export const ReportsActions = createActionGroup({
  source: 'AdminReports',
  events: {
    'Load Reports': emptyProps(),
    'Load Reports Success': props<{ items: AdminReport[] }>(),
    'Load Reports Failure': props<{ error: string }>(),
    'Update Report': props<{ id: string; status: string; outcome?: string }>(),
    'Update Report Success': props<{ id: string }>(),
    'Update Report Failure': props<{ error: string }>(),
  },
});
