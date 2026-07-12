import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ChatActions } from '../store/chat.actions';
import { selectChatError, selectChatStatus, selectConversationsList } from '../store/chat.selectors';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-3 text-base font-medium text-gray-100">Support chats</h1>

    @if (status() === 'loading') {
      <p class="text-xs text-gray-500">Loading...</p>
    } @else if (status() === 'error') {
      <p class="text-xs text-red-400">{{ error() }}</p>
    } @else if (conversations().length === 0) {
      <p class="text-xs text-gray-500">No active conversations.</p>
    } @else {
      <div class="flex flex-col gap-1">
        @for (conv of conversations(); track conv.id) {
          <div
            (click)="open(conv.id)"
            class="cursor-pointer rounded-md border border-(--color-surface-700) bg-(--color-surface-800) p-2.5 hover:bg-(--color-surface-700)"
          >
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-gray-100">{{ conv.participantAName }} · {{ conv.participantBName }}</span>
              @if (conv.unreadCount > 0) {
                <span class="badge bg-(--color-brand-100) text-(--color-brand-900)">{{ conv.unreadCount }}</span>
              }
            </div>
            <p class="mt-0.5 truncate text-[11px] text-gray-500">{{ conv.lastMessagePreview }}</p>
          </div>
        }
      </div>
    }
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

  open(conversationId: string): void {
    this.router.navigate(['/chat', conversationId]);
  }
}
