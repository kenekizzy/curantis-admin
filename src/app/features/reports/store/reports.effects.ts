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

  updateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsActions.updateReportSuccess),
      tap(() => this.toast.success('Report updated')),
      map(() => ReportsActions.loadReports()),
    ),
  );

  updateFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ReportsActions.updateReportFailure),
        tap(({ error }) => this.toast.error(error)),
      ),
    { dispatch: false },
  );
}
