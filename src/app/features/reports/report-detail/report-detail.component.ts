import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { ReportsActions } from '../store/reports.actions';
import { selectReportsList } from '../store/reports.selectors';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (report(); as r) {
      <div
        class="max-w-lg rounded-(--radius-card) border bg-(--color-surface-800) p-4"
        [class]="r.isSafeguarding ? 'border-red-700' : 'border-(--color-surface-700)'"
      >
        @if (r.isSafeguarding) {
          <div class="mb-3 rounded-md bg-red-100 px-3 py-2 text-xs text-red-700">
            Safeguarding category — requires Super Admin review
          </div>
        }

        <dl class="mb-3 grid grid-cols-2 gap-y-2 text-xs">
          <dt class="text-gray-500">Reporter</dt>
          <dd class="text-gray-100">{{ r.reporterName }}</dd>
          <dt class="text-gray-500">Accused</dt>
          <dd class="text-gray-100">{{ r.accusedName }}</dd>
          <dt class="text-gray-500">Category</dt>
          <dd class="text-gray-100">{{ r.category }}</dd>
        </dl>

        <p class="mb-3 text-xs text-gray-300">{{ r.description }}</p>

        @if (r.imageUrls.length) {
          <div class="mb-3 flex gap-1.5">
            @for (url of r.imageUrls; track url) {
              <img [src]="url" alt="Evidence image submitted with the report" class="h-16 w-16 rounded-md object-cover" />
            }
          </div>
        }

        <label class="mb-1 block text-xs text-gray-500">Outcome notes</label>
        <textarea
          [(ngModel)]="outcome"
          rows="2"
          class="mb-2 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) p-2 text-xs text-gray-100"
        ></textarea>

        <label class="mb-1 block text-xs text-gray-500">Status</label>
        <select
          [(ngModel)]="status"
          class="mb-3 w-full rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
        >
          <option value="UNDER_REVIEW">Under review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="ESCALATED">Escalated</option>
        </select>

        <button (click)="submit(r.id)" class="w-full rounded-md bg-(--color-brand-600) py-1.5 text-xs font-medium text-white">
          Update report
        </button>
      </div>
    } @else {
      <p class="text-xs text-gray-500">Report not found.</p>
    }
  `,
})
export class ReportDetailComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  private reportId = this.route.snapshot.paramMap.get('id') ?? '';
  private reports = this.store.selectSignal(selectReportsList);
  report = computed(() => this.reports().find((r) => r.id === this.reportId));

  outcome = signal('');
  status = signal('UNDER_REVIEW');

  ngOnInit(): void {
    if (this.reports().length === 0) {
      this.store.dispatch(ReportsActions.loadReports());
    }
  }

  submit(id: string): void {
    this.store.dispatch(
      ReportsActions.updateReport({
        id,
        status: this.status(),
        outcome: this.outcome().trim() || undefined,
      }),
    );
  }
}
