import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { SocketService } from '../../../core/socket/socket.service';
import { selectCurrentAdmin } from '../../../core/auth/auth.selectors';
import { ToastService } from '../../../core/services/toast.service';
import { ChatActions } from '../store/chat.actions';
import { selectMessagesForConversation, selectTypingForConversation } from '../store/chat.selectors';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-[480px] flex-col rounded-(--radius-card) border border-(--color-surface-700) bg-(--color-surface-800)">
      <div class="flex-1 space-y-1.5 overflow-y-auto p-3">
        @for (msg of messages(); track msg.id) {
          <div
            class="max-w-[70%] rounded-lg px-2.5 py-1.5 text-xs"
            [class]="isOwnMessage(msg.senderId) ? 'ml-auto bg-(--color-brand-600) text-white' : 'bg-(--color-surface-700) text-gray-100'"
          >
            @if (msg.text) { {{ msg.text }} }
            @if (msg.fileUrl) {
              <img [src]="msg.fileUrl" alt="Chat attachment" class="max-h-32 rounded" />
            }
            @if (msg.status === 'sending') {
              <span class="ml-1 text-[10px] opacity-70">sending…</span>
            }
          </div>
        }
        @if (typingUsers().length) {
          <p class="text-[11px] italic text-gray-500">Typing...</p>
        }
      </div>

      <div class="flex gap-1.5 border-t border-(--color-surface-700) p-2">
        <input #fileInput type="file" (change)="onFileSelected($event)" class="hidden" />
        <button
          (click)="fileInput.click()"
          class="rounded-md border border-(--color-surface-600) px-2 text-xs text-gray-300"
        >
          📎
        </button>
        <input
          [(ngModel)]="draft"
          (input)="onTyping()"
          (keydown.enter)="send()"
          placeholder="Reply as support agent..."
          class="flex-1 rounded-md border border-(--color-surface-600) bg-(--color-surface-900) px-2.5 py-1.5 text-xs text-gray-100"
        />
        <button (click)="send()" class="rounded-md bg-(--color-brand-600) px-3 py-1.5 text-xs text-white">Send</button>
      </div>
    </div>
  `,
})
export class ChatWindowComponent implements OnInit {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private socket = inject(SocketService);
  private chatService = inject(ChatService);
  private toast = inject(ToastService);

  private conversationId = this.route.snapshot.paramMap.get('conversationId') ?? '';
  private admin = this.store.selectSignal(selectCurrentAdmin);
  private currentAdminId = computed(() => this.admin()?.id ?? '');

  draft = signal('');
  messages = this.store.selectSignal(selectMessagesForConversation(this.conversationId));
  typingUsers = this.store.selectSignal(selectTypingForConversation(this.conversationId));

  ngOnInit(): void {
    this.socket.join(this.conversationId);
    this.socket.onHistory((messages) => {
      this.store.dispatch(ChatActions.messagesLoaded({ conversationId: this.conversationId, messages }));
    });
  }

  isOwnMessage(senderId: string): boolean {
    return senderId === this.currentAdminId();
  }

  onTyping(): void {
    this.socket.typing(this.conversationId);
  }

  send(): void {
    const text = this.draft().trim();
    if (!text) return;

    const tempId = `temp-${Date.now()}`;
    this.store.dispatch(
      ChatActions.messageSentOptimistic({
        tempId,
        message: {
          id: tempId,
          conversationId: this.conversationId,
          senderId: this.currentAdminId(),
          text,
          fileUrl: null,
          fileName: null,
          fileType: null,
          readAt: null,
          createdAt: new Date().toISOString(),
        },
      }),
    );

    this.socket.send({ conversationId: this.conversationId, text });
    this.socket.onAck(({ messageId, sentAt }) => {
      this.store.dispatch(ChatActions.messageAcked({ tempId, messageId, sentAt }));
    });

    this.draft.set('');
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.uploadAndSend(file);
  }

  private async uploadAndSend(file: File): Promise<void> {
    try {
      const res = await firstValueFrom(this.chatService.getUploadUrl(this.conversationId, file.type, file.size, file.name));
      await fetch(res.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      this.socket.send({
        conversationId: this.conversationId,
        fileUrl: res.data.fileUrl,
        fileType: file.type,
        fileName: file.name,
      });
    } catch {
      this.toast.error('Failed to upload attachment');
    }
  }
}
