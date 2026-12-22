import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UsersActions } from '../store/users.actions';
import {
  selectUsersDetailError,
  selectUsersDetailStatus,
  selectUsersSelected,
} from '../store/users.selectors';
import { AdminUserDetail } from '../store/users.state';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

type StatusAction = 'suspend' | 'reinstate';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ConfirmDialogComponent, StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-5">
      <div class="flex items-center justify-between gap-3">
        <a
          routerLink="/users"
          class="btn-secondary focus-ring inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
        >
          ← Back to users
        </a>
        <button
          type="button"
          (click)="reload()"
          [disabled]="detailStatus() === 'loading'"
          class="btn-secondary focus-ring rounded-md px-3 py-1.5 text-xs font-medium"
        >
          Refresh
        </button>
      </div>

      @if (detailStatus() === 'loading' && !user()) {
        <div class="surface-card rounded-xl p-6 text-xs text-[var(--muted-foreground)]">Loading user details...</div>
      } @else if (detailStatus() === 'not_found') {
        <app-state-message
          variant="empty"
          title="User not found"
          message="No user exists with this ID (404). They may have been removed."
        />
      } @else if (detailStatus() === 'error' && !user()) {
        <app-state-message
          variant="error"
          title="Couldn't load user details"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="detailError()"
          (retry)="reload()"
        />
      } @else if (user()) {
        @let u = user()!;
        <!-- Top User Hero Card -->
        <section class="surface-card rounded-xl p-5">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="flex items-start gap-3.5">
              @if (u.quickInfo.avatarUrl) {
                <img
                  [src]="u.quickInfo.avatarUrl"
                  [alt]="displayName(u)"
                  class="h-14 w-14 shrink-0 rounded-full border border-[var(--border)] object-cover"
                />
              } @else {
                <div
                  class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--content)] text-base font-semibold text-[var(--foreground)]"
                >
                  {{ initials(u) }}
                </div>
              }

              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-base font-semibold text-[var(--foreground)]">{{ displayName(u) }}</h1>
                  <span class="badge font-mono" [class]="roleClass(u.role)">{{ u.role }}</span>
                  <span class="badge" [class]="statusClass(u.status)">{{ u.status }}</span>
                  @if (u.pendingDocuments.totalCount > 0) {
                    <span class="badge badge-warning tabular-nums">
                      {{ u.pendingDocuments.totalCount }} pending review
                    </span>
                  }
                </div>

                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted-foreground)]">
                  <span>{{ u.email ?? 'No email' }}</span>
                  <span>·</span>
                  <span class="font-mono">{{ u.phone ?? 'No phone' }}</span>
                  <span>·</span>
                  <span class="font-mono text-[11px]">ID: {{ u.id }}</span>
                </div>

                <div class="flex flex-wrap items-center gap-2 pt-0.5">
                  <span class="badge" [class]="u.emailVerified ? 'badge-success' : 'badge-neutral'">
                    Email {{ u.emailVerified ? 'Verified ✓' : 'Unverified' }}
                  </span>
                  <span class="badge" [class]="u.phoneVerified ? 'badge-success' : 'badge-neutral'">
                    Phone {{ u.phoneVerified ? 'Verified ✓' : 'Unverified' }}
                  </span>
                  <span class="text-[11px] text-[var(--muted-foreground)]">
                    Joined {{ u.createdAt | date: 'd MMM y, HH:mm' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              @if (u.status !== 'SUSPENDED') {
                <button
                  type="button"
                  (click)="pendingAction.set('suspend')"
                  class="btn-danger focus-ring rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  Suspend account
                </button>
              } @else {
                <button
                  type="button"
                  (click)="pendingAction.set('reinstate')"
                  class="btn-success focus-ring rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  Reinstate account
                </button>
              }
            </div>
          </div>

          <!-- QuickInfo Summary Strip -->
          @if (u.quickInfo.hasProfile) {
            <div class="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--card-border)] pt-4 sm:grid-cols-4">
              <div class="surface-subtle rounded-lg p-3">
                <div class="text-[11px] text-[var(--muted-foreground)]">Location</div>
                <div class="mt-0.5 text-xs font-semibold text-[var(--foreground)]">{{ locationLabel(u) }}</div>
              </div>

              @if (u.quickInfo.workerType) {
                <div class="surface-subtle rounded-lg p-3">
                  <div class="text-[11px] text-[var(--muted-foreground)]">Hourly Rate</div>
                  <div class="mt-0.5 text-xs font-semibold tabular-nums text-[var(--foreground)]">
                    @if (u.quickInfo.hourlyRateKobo != null) {
                      ₦{{ toNaira(u.quickInfo.hourlyRateKobo) | number }}/hr
                    } @else {
                      —
                    }
                  </div>
                </div>
                <div class="surface-subtle rounded-lg p-3">
                  <div class="text-[11px] text-[var(--muted-foreground)]">Rating &amp; Reviews</div>
                  <div class="mt-0.5 text-xs font-semibold tabular-nums text-[var(--foreground)]">
                    <span class="text-[var(--warning)]">★ {{ formatRating(u.quickInfo.avgRating) }}</span>
                    <span class="ml-1 font-normal text-[var(--muted-foreground)]">({{ u.quickInfo.reviewCount ?? 0 }})</span>
                  </div>
                </div>
                <div class="surface-subtle rounded-lg p-3">
                  <div class="text-[11px] text-[var(--muted-foreground)]">Verification &amp; Availability</div>
                  <div class="mt-1 flex flex-wrap items-center gap-1.5">
                    @if (u.quickInfo.verificationStatus) {
                      <span class="badge" [class]="verificationClass(u.quickInfo.verificationStatus)">
                        {{ u.quickInfo.verificationStatus }}
                      </span>
                    }
                    <span class="badge" [class]="u.quickInfo.isAvailable ? 'badge-success' : 'badge-neutral'">
                      {{ u.quickInfo.isAvailable ? 'Available' : 'Unavailable' }}
                    </span>
                  </div>
                </div>
              } @else if (u.clientProfile) {
                <div class="surface-subtle rounded-lg p-3">
                  <div class="text-[11px] text-[var(--muted-foreground)]">Care Recipient</div>
                  <div class="mt-0.5 text-xs font-semibold text-[var(--foreground)]">
                    {{ u.clientProfile.careRecipientName ?? 'Not specified' }}
                  </div>
                </div>
                <div class="surface-subtle rounded-lg p-3 sm:col-span-2">
                  <div class="text-[11px] text-[var(--muted-foreground)]">Emergency Contact</div>
                  <div class="mt-0.5 text-xs font-semibold text-[var(--foreground)]">
                    {{ u.clientProfile.emergencyName }} ·
                    <span class="font-mono font-normal">{{ u.clientProfile.emergencyPhone }}</span>
                  </div>
                </div>
              }
            </div>
          }
        </section>

        <!-- Pending Documents Requiring Review -->
        @if (u.pendingDocuments.totalCount > 0) {
          <section
            class="surface-card rounded-xl p-5 space-y-4"
            style="border-color: color-mix(in srgb, var(--warning) 45%, transparent);"
          >
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
              <div>
                <h2 class="text-sm font-semibold text-[var(--foreground)]">Pending Documents Requiring Review</h2>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {{ u.pendingDocuments.verifications.length }} identity verification(s) ·
                  {{ u.pendingDocuments.credentials.length }} professional credential(s)
                </p>
              </div>
              <span class="badge badge-warning tabular-nums">{{ u.pendingDocuments.totalCount }} pending</span>
            </div>

            @if (u.pendingDocuments.verifications.length > 0) {
              <div class="space-y-3">
                <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Pending Identity Submissions
                </h3>
                @for (verif of u.pendingDocuments.verifications; track verif.id) {
                  <div class="surface-subtle rounded-xl p-4 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2">
                        <span class="badge badge-warning">{{ verif.status }}</span>
                        <span class="font-mono text-[var(--foreground)]">NIN: {{ verif.nin ?? '—' }}</span>
                      </div>
                      <span class="text-[11px] text-[var(--muted-foreground)]">
                        Submitted {{ verif.createdAt | date: 'd MMM y, HH:mm' }}
                      </span>
                    </div>

                    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div class="doc-canvas rounded-lg p-3 text-center">
                        @if (verif.idDocUrl) {
                          <a [href]="verif.idDocUrl" target="_blank" rel="noopener noreferrer" class="block">
                            <img
                              [src]="verif.idDocUrl"
                              alt="Identity document"
                              class="mx-auto max-h-44 rounded-md object-contain"
                            />
                          </a>
                          <a
                            [href]="verif.idDocUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="mt-2 inline-block text-[11px] font-medium text-[var(--primary)] hover:underline"
                          >
                            Open ID Document ↗
                          </a>
                        } @else {
                          <p class="py-6 text-xs text-[var(--muted-foreground)]">No ID document uploaded</p>
                        }
                      </div>

                      <div class="doc-canvas rounded-lg p-3 text-center">
                        @if (verif.selfieUrl) {
                          <a [href]="verif.selfieUrl" target="_blank" rel="noopener noreferrer" class="block">
                            <img
                              [src]="verif.selfieUrl"
                              alt="Live selfie"
                              class="mx-auto max-h-44 rounded-md object-contain"
                            />
                          </a>
                          <a
                            [href]="verif.selfieUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="mt-2 inline-block text-[11px] font-medium text-[var(--primary)] hover:underline"
                          >
                            Open Live Selfie ↗
                          </a>
                        } @else {
                          <p class="py-6 text-xs text-[var(--muted-foreground)]">No selfie uploaded</p>
                        }
                      </div>
                    </div>

                    @if (verif.adminNote) {
                      <p class="text-xs text-[var(--muted-foreground)]">
                        <span class="font-medium text-[var(--foreground)]">Note:</span> {{ verif.adminNote }}
                      </p>
                    }
                  </div>
                }
              </div>
            }

            @if (u.pendingDocuments.credentials.length > 0) {
              <div class="space-y-3">
                <h3 class="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Pending Professional Credentials
                </h3>
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                  @for (cred of u.pendingDocuments.credentials; track cred.id) {
                    <div class="surface-subtle rounded-xl p-4 space-y-2 text-xs">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="font-semibold text-[var(--foreground)]">{{ cred.title }}</div>
                          <div class="text-[var(--muted-foreground)]">{{ cred.issuingBody }}</div>
                        </div>
                        <span class="badge badge-warning">{{ cred.status }}</span>
                      </div>
                      <div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--muted-foreground)]">
                        <span>Licence: <span class="font-mono text-[var(--foreground)]">{{ cred.licenceNumber ?? '—' }}</span></span>
                        <span>Expires: <span class="text-[var(--foreground)]">{{ cred.expiresAt ? (cred.expiresAt | date: 'd MMM y') : 'No expiry' }}</span></span>
                      </div>
                      @if (cred.adminNote) {
                        <p class="text-[11px] text-[var(--muted-foreground)]">Note: {{ cred.adminNote }}</p>
                      }
                      <div class="pt-1">
                        <a
                          [href]="cred.documentUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="btn-secondary focus-ring inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium"
                        >
                          View credential document ↗
                        </a>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </section>
        }

        <!-- Full Profile Details -->
        @if (u.workerProfile; as wp) {
          <section class="surface-card rounded-xl p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
              <h2 class="text-sm font-semibold text-[var(--foreground)]">Worker Profile</h2>
              <span class="badge font-mono" [class]="roleClass(wp.workerType)">{{ wp.workerType }}</span>
            </div>

            @if (wp.bio) {
              <p class="surface-subtle rounded-lg p-3.5 text-xs leading-relaxed text-[var(--foreground)]">
                {{ wp.bio }}
              </p>
            }

            <dl class="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Institution</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">{{ wp.institution ?? '—' }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Field of study</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">{{ wp.fieldOfStudy ?? '—' }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Years experience</dt>
                <dd class="text-right font-medium tabular-nums text-[var(--foreground)]">
                  {{ wp.yearsExperience != null ? wp.yearsExperience + ' yrs' : '—' }}
                </dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Graduation year</dt>
                <dd class="text-right font-medium tabular-nums text-[var(--foreground)]">{{ wp.gradYear ?? '—' }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Location</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">{{ wp.lga }}, {{ wp.state }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Profile updated</dt>
                <dd class="text-right text-[var(--muted-foreground)]">{{ wp.updatedAt | date: 'd MMM y, HH:mm' }}</dd>
              </div>
            </dl>

            @if (wp.skills.length > 0 || wp.languages.length > 0) {
              <div class="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                @if (wp.skills.length > 0) {
                  <div>
                    <div class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      Skills
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      @for (skill of wp.skills; track skill) {
                        <span class="badge badge-primary">{{ skill }}</span>
                      }
                    </div>
                  </div>
                }
                @if (wp.languages.length > 0) {
                  <div>
                    <div class="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      Languages
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      @for (lang of wp.languages; track lang) {
                        <span class="badge badge-neutral">{{ lang }}</span>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </section>
        }

        @if (u.clientProfile; as cp) {
          <section class="surface-card rounded-xl p-5 space-y-4">
            <h2 class="border-b border-[var(--card-border)] pb-3 text-sm font-semibold text-[var(--foreground)]">
              Client Profile
            </h2>
            <dl class="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Location</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">{{ cp.lga }}, {{ cp.state }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Care recipient</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">
                  {{ cp.careRecipientName ?? '—' }}
                  @if (cp.careRecipientAge != null) {
                    ({{ cp.careRecipientAge }} yrs)
                  }
                </dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Relationship</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">{{ cp.careRecipientRel ?? '—' }}</dd>
              </div>
              <div class="flex justify-between gap-2 border-b border-[var(--card-border)] pb-2">
                <dt class="text-[var(--muted-foreground)]">Emergency contact</dt>
                <dd class="text-right font-medium text-[var(--foreground)]">
                  {{ cp.emergencyName }} · <span class="font-mono">{{ cp.emergencyPhone }}</span>
                </dd>
              </div>
            </dl>
            @if (cp.careNeedsSummary) {
              <div>
                <div class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Care Needs Summary
                </div>
                <p class="surface-subtle rounded-lg p-3.5 text-xs leading-relaxed text-[var(--foreground)]">
                  {{ cp.careNeedsSummary }}
                </p>
              </div>
            }
          </section>
        }

        @if (!u.workerProfile && !u.clientProfile) {
          <section class="surface-card rounded-xl p-5">
            <h2 class="mb-1 text-sm font-semibold text-[var(--foreground)]">Profile Details</h2>
            <p class="text-xs text-[var(--muted-foreground)]">
              This user has not completed a client or worker profile yet.
            </p>
          </section>
        }

        <!-- All Worker Credentials -->
        @if (u.workerProfile && u.workerProfile.credentials.length > 0) {
          <section class="surface-card overflow-hidden rounded-xl">
            <div class="flex items-center justify-between border-b border-[var(--card-border)] px-5 py-4">
              <div>
                <h2 class="text-sm font-semibold text-[var(--foreground)]">All Credentials</h2>
                <p class="text-xs text-[var(--muted-foreground)]">
                  {{ u.workerProfile.credentials.length }} submitted professional credential(s)
                </p>
              </div>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr class="table-head-row">
                    <th class="px-5 py-3">Credential</th>
                    <th class="px-4 py-3">Licence No.</th>
                    <th class="px-4 py-3">Expires</th>
                    <th class="px-4 py-3">Status</th>
                    <th class="px-4 py-3">Admin Note</th>
                    <th class="px-5 py-3 text-right">Document</th>
                  </tr>
                </thead>
                <tbody>
                  @for (cred of u.workerProfile.credentials; track cred.id) {
                    <tr class="table-row">
                      <td class="px-5 py-3.5">
                        <div class="font-medium text-[var(--foreground)]">{{ cred.title }}</div>
                        <div class="text-[11px] text-[var(--muted-foreground)]">{{ cred.issuingBody }}</div>
                      </td>
                      <td class="px-4 py-3.5 font-mono text-[var(--foreground)]">{{ cred.licenceNumber ?? '—' }}</td>
                      <td class="px-4 py-3.5 text-[var(--muted-foreground)]">
                        {{ cred.expiresAt ? (cred.expiresAt | date: 'd MMM y') : '—' }}
                      </td>
                      <td class="px-4 py-3.5">
                        <span class="badge" [class]="verificationClass(cred.status)">{{ cred.status }}</span>
                      </td>
                      <td class="px-4 py-3.5 text-[var(--muted-foreground)]">{{ cred.adminNote ?? '—' }}</td>
                      <td class="px-5 py-3.5 text-right">
                        <a
                          [href]="cred.documentUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="btn-secondary focus-ring inline-flex rounded-md px-2.5 py-1 text-xs font-medium"
                        >
                          Open ↗
                        </a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <!-- All Identity Verifications -->
        @if (u.verifications.length > 0) {
          <section class="surface-card rounded-xl p-5 space-y-4">
            <div class="border-b border-[var(--card-border)] pb-3">
              <h2 class="text-sm font-semibold text-[var(--foreground)]">Verification History</h2>
              <p class="text-xs text-[var(--muted-foreground)]">
                {{ u.verifications.length }} identity submission(s) on record
              </p>
            </div>
            <div class="space-y-3">
              @for (v of u.verifications; track v.id) {
                <div class="surface-subtle rounded-xl p-4 space-y-2.5 text-xs">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span class="badge" [class]="verificationClass(v.status)">{{ v.status }}</span>
                      <span class="font-mono text-[var(--foreground)]">NIN: {{ v.nin ?? '—' }}</span>
                    </div>
                    <span class="text-[11px] text-[var(--muted-foreground)]">
                      {{ v.createdAt | date: 'd MMM y, HH:mm' }}
                    </span>
                  </div>
                  @if (v.adminNote) {
                    <p class="text-[var(--muted-foreground)]">
                      <span class="font-medium text-[var(--foreground)]">Admin note:</span> {{ v.adminNote }}
                    </p>
                  }
                  <div class="flex flex-wrap gap-2 pt-1">
                    @if (v.idDocUrl) {
                      <a
                        [href]="v.idDocUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                      >
                        National ID ↗
                      </a>
                    }
                    @if (v.selfieUrl) {
                      <a
                        [href]="v.selfieUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn-secondary focus-ring rounded-md px-2.5 py-1 text-xs font-medium"
                      >
                        Live Selfie ↗
                      </a>
                    }
                  </div>
                </div>
              }
            </div>
          </section>
        }

        @if (pendingAction(); as action) {
          <app-confirm-dialog
            [title]="action === 'suspend' ? 'Suspend this account?' : 'Reinstate this account?'"
            [description]="
              action === 'suspend'
                ? 'The user will be immediately logged out and unable to log back in until reinstated.'
                : 'The user will regain full access to the platform.'
            "
            [requireReason]="true"
            (confirmed)="onConfirmed(u.id, action, $event)"
            (cancelled)="pendingAction.set(null)"
          />
        }
      }
    </div>
  `,
})
export class UserDetailComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);

  private userId = '';

  user = this.store.selectSignal(selectUsersSelected);
  detailStatus = this.store.selectSignal(selectUsersDetailStatus);
  detailError = this.store.selectSignal(selectUsersDetailError);

  pendingAction = signal<StatusAction | null>(null);

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.userId) {
      this.store.dispatch(UsersActions.loadUserDetail({ id: this.userId }));
    }
  }

  ngOnDestroy(): void {
    this.store.dispatch(UsersActions.clearSelectedUser());
  }

  reload(): void {
    if (this.userId) {
      this.store.dispatch(UsersActions.loadUserDetail({ id: this.userId }));
    }
  }

  onConfirmed(id: string, action: StatusAction, reason: string): void {
    const status = action === 'suspend' ? 'SUSPENDED' : 'ACTIVE';
    this.store.dispatch(UsersActions.updateStatus({ id, status, reason }));
    this.pendingAction.set(null);
  }

  displayName(user: AdminUserDetail): string {
    return user.quickInfo?.fullName || user.email || user.phone || 'Unnamed user';
  }

  initials(user: AdminUserDetail): string {
    const source = user.quickInfo?.fullName || user.email || user.phone || 'U';
    const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }

  locationLabel(user: AdminUserDetail): string {
    const parts = [user.quickInfo?.lga, user.quickInfo?.state].filter(Boolean);
    return parts.length ? parts.join(', ') : '—';
  }

  toNaira(kobo: string | number): number {
    return Number(kobo) / 100;
  }

  formatRating(rating: string | number | null): string {
    if (rating == null) return '—';
    const num = Number(rating);
    return Number.isFinite(num) ? num.toFixed(2) : String(rating);
  }

  roleClass(role: string): string {
    const map: Record<string, string> = {
      CLIENT: 'badge-client',
      HW: 'badge-hw',
      HS: 'badge-hs',
      ADMIN: 'badge-admin',
    };
    return map[role] ?? 'badge-neutral';
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'badge-success',
      PENDING: 'badge-pending',
      SUSPENDED: 'badge-suspended',
      DEACTIVATED: 'badge-neutral',
    };
    return map[status] ?? 'badge-neutral';
  }

  verificationClass(status: string): string {
    const map: Record<string, string> = {
      VERIFIED: 'badge-success',
      PENDING: 'badge-warning',
      REJECTED: 'badge-error',
      EXPIRED: 'badge-error',
      SUSPENDED: 'badge-suspended',
    };
    return map[status] ?? 'badge-neutral';
  }
}
