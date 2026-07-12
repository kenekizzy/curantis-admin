import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ReportsActions } from '../store/reports.actions';
import { selectReportsError, selectReportsList, selectReportsStatus } from '../store/reports.selectors';

@Component({
  selector: 'app-report-queue',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-3 text-base font-medium text-gray-100">Reports</h1>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (reports().length === 0) {
      <p class="text-xs text-gray-500">No reports found.</p>
    } @else {
      <table class="w-full text-xs">
        <thead>
          <tr class="border-b border-(--color-surface-700) text-left text-gray-500">
            <th class="py-2 font-normal">Category</th>
            <th class="font-normal">Reporter</th>
            <th class="font-normal">Accused</th>
            <th class="font-normal">Status</th>
            <th class="font-normal">Submitted</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (report of reports(); track report.id) {
            <tr class="border-b border-(--color-surface-800)">
              <td class="py-2 text-gray-100">
                {{ report.category }}
                @if (report.isSafeguarding) {
                  <span class="badge ml-1 bg-red-100 text-red-700">Safeguarding</span>
                }
              </td>
              <td class="text-gray-100">{{ report.reporterName }}</td>
              <td class="text-gray-100">{{ report.accusedName }}</td>
              <td><span class="badge" [class]="statusClass(report.status)">{{ report.status }}</span></td>
              <td class="text-gray-500">{{ report.createdAt | date: 'd MMM' }}</td>
              <td><button (click)="viewReport(report.id)" class="text-(--color-brand-600)">Review</button></td>
            </tr>
          }
        </tbody>
      </table>
    }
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

  viewReport(id: string): void {
    this.router.navigate(['/reports', id]);
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      OPEN: 'bg-amber-100 text-amber-700',
      UNDER_REVIEW: 'bg-blue-100 text-blue-700',
      RESOLVED: 'bg-green-100 text-green-700',
      ESCALATED: 'bg-red-100 text-red-700',
    };
    return map[status] ?? '';
  }
}
