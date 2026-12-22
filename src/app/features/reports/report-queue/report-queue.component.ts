import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ReportsActions } from '../store/reports.actions';
import { selectReportsError, selectReportsList, selectReportsStatus } from '../store/reports.selectors';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-report-queue',
  standalone: true,
  imports: [DatePipe, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load reports"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (reports().length === 0) {
        <app-state-message
          variant="empty"
          title="No reports found"
          message="Incident reports will appear here as they're submitted."
        />
      } @else {
        <div class="surface-card overflow-hidden rounded-xl">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr class="table-head-row">
                  <th class="px-5 py-3">Category</th>
                  <th class="px-5 py-3">Reporter</th>
                  <th class="px-5 py-3">Accused</th>
                  <th class="px-5 py-3">Status</th>
                  <th class="px-5 py-3">Submitted</th>
                  <th class="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (report of reports(); track report.id) {
                  <tr class="table-row">
                    <td class="px-5 py-3.5 font-medium text-[var(--foreground)]">
                      {{ report.category }}
                      @if (report.isSafeguarding) {
                        <span class="badge badge-error ml-1.5">Safeguarding</span>
                      }
                    </td>
                    <td class="px-5 py-3.5 text-[var(--foreground)]">{{ report.reporterName }}</td>
                    <td class="px-5 py-3.5 text-[var(--foreground)]">{{ report.accusedName }}</td>
                    <td class="px-5 py-3.5">
                      <span class="badge" [class]="statusClass(report.status)">{{ report.status }}</span>
                    </td>
                    <td class="px-5 py-3.5 text-[var(--muted-foreground)]">{{ report.createdAt | date: 'd MMM' }}</td>
                    <td class="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        (click)="viewReport(report.id)"
                        class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class ReportQueueComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  reports = this.store.selectSignal(selectReportsList);
  status = this.store.selectSignal(selectReportsStatus);
  error = this.store.selectSignal(selectReportsError);

  ngOnInit(): void {
    this.store.dispatch(ReportsActions.loadReports());
  }

  reload(): void {
    this.store.dispatch(ReportsActions.loadReports());
  }

  viewReport(id: string): void {
    this.router.navigate(['/reports', id]);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      OPEN: 'badge-warning',
      UNDER_REVIEW: 'badge-primary',
      RESOLVED: 'badge-success',
      ESCALATED: 'badge-error',
    };
    return map[status] ?? 'badge-neutral';
  }
}
