import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ReportsActions } from './reports.actions';
import { ReportsService } from '../services/reports.service';
import { ToastService } from '../../../core/services/toast.service';

@Injectable()
export class ReportsEffects {
  private actions$ = inject(Actions);
  private reportsService = inject(ReportsService);
  private toast = inject(ToastService);

  // Fetches the full report queue; the queue component filters by status client-side.
  loadReports$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.loadReports),
      switchMap(() =>
        this.reportsService.list().pipe(
          map((res) => ReportsActions.loadReportsSuccess({ items: res.data })),
          catchError((err) => of(ReportsActions.loadReportsFailure({ error: err.message ?? 'Failed to load reports' }))),
        ),
      ),
    ),
  );

  // Sets status (and optional outcome note) on a single report.
  updateReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.updateReport),
      switchMap(({ id, status, outcome }) =>
        this.reportsService.update(id, status, outcome).pipe(
          map(() => ReportsActions.updateReportSuccess({ id })),
          catchError((err) => of(ReportsActions.updateReportFailure({ error: err.message ?? 'Failed to update report' }))),
        ),
      ),
    ),
  );

  // Refetch-after-mutation: toast, then reload the whole queue rather than
  // patching the updated report in place.
  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.updateReportSuccess),
      tap(() => this.toast.success('Report updated')),
      map(() => ReportsActions.loadReports()),
    ),
  );

  // Non-dispatching: just surfaces the error as a toast.
  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReportsActions.updateReportFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
