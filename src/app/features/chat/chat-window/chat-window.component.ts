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
    <div class="surface-card fade-in flex h-[520px] flex-col overflow-hidden rounded-xl">
      <div class="flex-1 space-y-2 overflow-y-auto p-4">
        @for (msg of messages(); track msg.id) {
          <div
            class="max-w-[72%] rounded-xl px-3.5 py-2 text-xs leading-relaxed"
            [class]="
              isOwnMessage(msg.senderId)
                ? 'ml-auto bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'surface-subtle text-[var(--foreground)]'
            "
          >
            @if (msg.text) {
              {{ msg.text }}
            }
            @if (msg.fileUrl) {
              <img [src]="msg.fileUrl" alt="Chat attachment" class="max-h-36 rounded-lg" />
            }
            @if (msg.status === 'sending') {
              <span class="ml-1.5 text-[10px] opacity-75">sending…</span>
            }
          </div>
        }
        @if (typingUsers().length) {
          <p class="text-xs italic text-[var(--muted-foreground)]">Typing...</p>
        }
      </div>

      <div class="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--content)]/40 p-3">
        <input #fileInput type="file" (change)="onFileSelected($event)" class="hidden" />
        <button
          type="button"
          (click)="fileInput.click()"
          title="Attach file"
          class="btn-secondary focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs"
        >
          📎
        </button>
        <input
          [(ngModel)]="draft"
          (input)="onTyping()"
          (keydown.enter)="send()"
          placeholder="Reply as support agent..."
          class="input-field h-9 flex-1 rounded-lg px-3 text-xs"
        />
        <button
          type="button"
          (click)="send()"
          class="btn-primary focus-ring h-9 rounded-lg px-4 text-xs font-semibold"
        >
          Send
        </button>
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
