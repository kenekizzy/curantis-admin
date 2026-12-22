import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ChatActions } from '../store/chat.actions';
import { selectChatError, selectChatStatus, selectConversationsList } from '../store/chat.selectors';
import { StateMessageComponent } from '../../../shared/components/state-message/state-message.component';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [StateMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fade-in space-y-4">
      @if (status() === 'loading') {
        <p class="text-xs text-[var(--muted-foreground)]">Loading...</p>
      } @else if (status() === 'error') {
        <app-state-message
          variant="error"
          title="Couldn't load conversations"
          message="The request failed unexpectedly. Check your connection and try again."
          [detail]="error()"
          (retry)="reload()"
        />
      } @else if (conversations().length === 0) {
        <app-state-message
          variant="empty"
          title="No active conversations"
          message="Support conversations will show up here."
        />
      } @else {
        <div class="surface-card divide-y divide-[var(--card-border)] overflow-hidden rounded-xl">
          @for (conv of conversations(); track conv.id) {
            <button
              type="button"
              (click)="open(conv.id)"
              class="focus-ring flex w-full flex-col gap-1 p-4 text-left transition-colors hover:bg-[var(--content)]/60"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold text-[var(--foreground)]">
                  {{ conv.participantAName }} · {{ conv.participantBName }}
                </span>
                @if (conv.unreadCount > 0) {
                  <span class="badge badge-primary tabular-nums">{{ conv.unreadCount }}</span>
                }
              </div>
              <p class="truncate text-xs text-[var(--muted-foreground)]">{{ conv.lastMessagePreview }}</p>
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class ChatListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  conversations = this.store.selectSignal(selectConversationsList);
  status = this.store.selectSignal(selectChatStatus);
  error = this.store.selectSignal(selectChatError);

  ngOnInit(): void {
    this.store.dispatch(ChatActions.loadConversations());
  }

  reload(): void {
    this.store.dispatch(ChatActions.loadConversations());
  }

  open(conversationId: string): void {
    this.router.navigate(['/chat', conversationId]);
  }
}
