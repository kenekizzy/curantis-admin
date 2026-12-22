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
    <div class="fade-in max-w-xl">
      @if (report(); as r) {
        <div
          class="surface-card rounded-xl p-5"
          [style.border-color]="r.isSafeguarding ? 'color-mix(in srgb, var(--error) 55%, transparent)' : null"
        >
          @if (r.isSafeguarding) {
            <div class="badge-error mb-4 rounded-lg px-3.5 py-2.5 text-xs font-medium">
              Safeguarding category — requires Super Admin review
            </div>
          }

          <dl class="mb-4 grid grid-cols-2 gap-y-2.5 border-b border-[var(--card-border)] pb-4 text-xs">
            <dt class="text-[var(--muted-foreground)]">Reporter</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ r.reporterName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Accused</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ r.accusedName }}</dd>
            <dt class="text-[var(--muted-foreground)]">Category</dt>
            <dd class="font-medium text-[var(--foreground)]">{{ r.category }}</dd>
          </dl>

          <p class="surface-subtle mb-4 rounded-lg p-3.5 text-xs leading-relaxed text-[var(--foreground)]">
            {{ r.description }}
          </p>

          @if (r.imageUrls.length) {
            <div class="mb-4 flex flex-wrap gap-2">
              @for (url of r.imageUrls; track url) {
                <img
                  [src]="url"
                  alt="Evidence image submitted with the report"
                  class="h-16 w-16 rounded-lg border border-[var(--border)] object-cover"
                />
              }
            </div>
          }

          <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Outcome notes</label>
          <textarea
            [(ngModel)]="outcome"
            rows="2"
            class="input-field mb-3 w-full rounded-lg p-2.5 text-xs"
          ></textarea>

          <label class="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">Status</label>
          <select
            [(ngModel)]="status"
            class="input-field mb-4 w-full rounded-lg px-3 py-2 text-xs"
          >
            <option value="UNDER_REVIEW">Under review</option>
            <option value="RESOLVED">Resolved</option>
            <option value="ESCALATED">Escalated</option>
          </select>

          <button
            type="button"
            (click)="submit(r.id)"
            class="btn-primary focus-ring w-full rounded-lg py-2 text-xs font-semibold"
          >
            Update report
          </button>
        </div>
      } @else {
        <p class="text-xs text-[var(--muted-foreground)]">Report not found.</p>
      }
    </div>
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
