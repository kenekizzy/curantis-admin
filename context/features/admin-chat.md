# Admin Phase 7 — Admin Chat

> Socket.io client integration · Support conversation list · Chat window · File attachments
> **Estimated time:** ~3 days · Depends on backend Phase 8's Socket.io gateway

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Chat Feature Store](#-step-1--chat-feature-store)
- [Step 2 — Socket Service](#-step-2--socket-service)
- [Step 3 — Conversation List](#-step-3--conversation-list)
- [Step 4 — Chat Window](#-step-4--chat-window)
- [Step 5 — File Attachments](#-step-5--file-attachments)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Admins, unlike clients and workers, can join any conversation regardless of booking status — this is the support-access exception built into `ChatService.canAccess` on the backend in Phase 8. By the end of this phase, an admin can see a list of active support conversations, open any one of them, send and receive messages in real time with typing indicators and read receipts, and attach files — all wired through the same Socket.io gateway the client and worker apps use.

---

## 🗂️ Step 1 — Chat Feature Store

```typescript
// src/app/features/chat/store/chat.state.ts
export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  readAt: string | null;
  createdAt: string;
  status?: 'sending' | 'sent';
}

export interface ChatConversation {
  id: string;
  bookingId: string | null;
  participantAName: string;
  participantBName: string;
  lastMessagePreview: string;
  unreadCount: number;
}

export interface ChatState {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, string[]>;
  presence: Record<string, 'online' | 'offline' | 'away'>;
}
```

```typescript
// src/app/features/chat/store/chat.actions.ts
import { createActionGroup, props, emptyProps } from '@ngrx/store';
import { ChatConversation, ChatMessage } from './chat.state';

export const ChatActions = createActionGroup({
  source: 'AdminChat',
  events: {
    'Load Conversations': emptyProps(),
    'Load Conversations Success': props<{ items: ChatConversation[] }>(),
    'Open Conversation': props<{ conversationId: string }>(),
    'Messages Loaded': props<{ conversationId: string; messages: ChatMessage[] }>(),
    'Message Received': props<{ message: ChatMessage }>(),
    'Send Message': props<{ conversationId: string; text?: string; fileUrl?: string; fileType?: string; fileName?: string }>(),
    'Message Sent Optimistic': props<{ tempId: string; message: ChatMessage }>(),
    'Message Acked': props<{ tempId: string; messageId: string; sentAt: string }>(),
    'Typing Started': props<{ conversationId: string; userId: string }>(),
    'Typing Stopped': props<{ conversationId: string; userId: string }>(),
    'Presence Updated': props<{ userId: string; status: 'online' | 'offline' | 'away' }>(),
  },
});
```

```typescript
// src/app/features/chat/store/chat.reducer.ts
import { createReducer, on } from '@ngrx/store';
import { ChatActions } from './chat.actions';
import { ChatState } from './chat.state';

const initialState: ChatState = {
  conversations: [],
  activeConversationId: null,
  messages: {},
  typing: {},
  presence: {},
};

export const chatReducer = createReducer(
  initialState,
  on(ChatActions.loadConversationsSuccess, (state, { items }) => ({ ...state, conversations: items })),
  on(ChatActions.openConversation, (state, { conversationId }) => ({ ...state, activeConversationId: conversationId })),
  on(ChatActions.messagesLoaded, (state, { conversationId, messages }) => ({
    ...state,
    messages: { ...state.messages, [conversationId]: messages },
  })),
  on(ChatActions.messageReceived, (state, { message }) => ({
    ...state,
    messages: {
      ...state.messages,
      [message.conversationId]: [...(state.messages[message.conversationId] ?? []), message],
    },
  })),
  on(ChatActions.messageSentOptimistic, (state, { tempId, message }) => ({
    ...state,
    messages: {
      ...state.messages,
      [message.conversationId]: [...(state.messages[message.conversationId] ?? []), { ...message, id: tempId, status: 'sending' as const }],
    },
  })),
  on(ChatActions.messageAcked, (state, { tempId, messageId, sentAt }) => {
    const updated = { ...state.messages };
    for (const [convId, msgs] of Object.entries(updated)) {
      const idx = msgs.findIndex((m) => m.id === tempId);
      if (idx !== -1) {
        updated[convId] = [...msgs.slice(0, idx), { ...msgs[idx], id: messageId, createdAt: sentAt, status: 'sent' as const }, ...msgs.slice(idx + 1)];
        break;
      }
    }
    return { ...state, messages: updated };
  }),
  on(ChatActions.typingStarted, (state, { conversationId, userId }) => ({
    ...state,
    typing: { ...state.typing, [conversationId]: [...new Set([...(state.typing[conversationId] ?? []), userId])] },
  })),
  on(ChatActions.typingStopped, (state, { conversationId, userId }) => ({
    ...state,
    typing: { ...state.typing, [conversationId]: (state.typing[conversationId] ?? []).filter((id) => id !== userId) },
  })),
  on(ChatActions.presenceUpdated, (state, { userId, status }) => ({
    ...state,
    presence: { ...state.presence, [userId]: status },
  })),
);
```

> ⚠️ **This reducer is structurally identical to the Redux `ChatSlice` in the client app's documentation and the Zustand `useChatStore` in the worker app's documentation.** All three frontends implement the same optimistic-send-then-ack pattern against the same Socket.io contract from backend Phase 8 — keeping that contract consistent across three different state management libraries is the actual hard part of building chat three times. Refer back to those docs if anything here looks unfamiliar; the shape is deliberately matched.

---

## 🔌 Step 2 — Socket Service

```typescript
// src/app/core/socket/socket.service.ts
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { selectAuthToken } from '../auth/auth.selectors';
import { ChatActions } from '../../features/chat/store/chat.actions';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;
  private store = inject(Store);
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  connect(): void {
    const token = this.store.selectSignal(selectAuthToken)();
    if (!token || this.socket?.connected) return;

    this.socket = io(`${environment.wsUrl}/chat`, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('chat:message', ({ message }) => {
      this.store.dispatch(ChatActions.messageReceived({ message }));
    });

    this.socket.on('chat:message:ack', ({ messageId, sentAt }) => {
      // tempId correlation handled in the calling component via a local map — see Step 4
    });

    this.socket.on('chat:history', ({ messages }) => {
      // Dispatched from the join call site with the known conversationId — see Step 4
    });

    this.socket.on('chat:typing', ({ userId, conversationId }) => {
      this.store.dispatch(ChatActions.typingStarted({ conversationId, userId }));
      setTimeout(() => this.store.dispatch(ChatActions.typingStopped({ conversationId, userId })), 3000);
    });

    this.socket.on('chat:presence', ({ userId, status }) => {
      this.store.dispatch(ChatActions.presenceUpdated({ userId, status }));
    });

    this.heartbeatInterval = setInterval(() => this.socket?.emit('chat:heartbeat'), 60_000);
  }

  disconnect(): void {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.socket?.disconnect();
    this.socket = null;
  }

  join(conversationId: string): void {
    this.socket?.emit('chat:join', { conversationId });
  }

  send(payload: { conversationId: string; text?: string; fileUrl?: string; fileType?: string; fileName?: string }): void {
    this.socket?.emit('chat:send', payload);
  }

  typing(conversationId: string): void {
    this.socket?.emit('chat:typing', { conversationId });
  }

  markRead(conversationId: string, lastReadAt: string): void {
    this.socket?.emit('chat:read', { conversationId, lastReadAt });
  }

  onHistory(callback: (messages: any[]) => void): void {
    this.socket?.on('chat:history', ({ messages }) => callback(messages));
  }

  onAck(callback: (data: { messageId: string; sentAt: string }) => void): void {
    this.socket?.once('chat:message:ack', callback);
  }
}
```

```bash
npm install socket.io-client
```

### Connect on login, disconnect on logout

```typescript
// src/app/core/auth/auth.effects.ts (addition)
import { SocketService } from '../socket/socket.service';

@Injectable()
export class AuthEffects {
  private socketService = inject(SocketService);

  loginSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess),
      tap(() => {
        this.router.navigate(['/dashboard']);
        this.socketService.connect();
      }),
    ),
    { dispatch: false },
  );

  logoutSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logoutSuccess),
      tap(() => {
        this.socketService.disconnect();
        this.router.navigate(['/login']);
      }),
    ),
    { dispatch: false },
  );
}
```

> ⚠️ **The socket connects once per login session, not once per chat component mount.** If `connect()` were called from the chat list component's `ngOnInit` instead of the auth success effect, navigating away from and back to the chat section would create duplicate socket connections. Connect at the session level, join/leave specific conversation rooms at the component level.

---

## 📋 Step 3 — Conversation List

```typescript
// src/app/features/chat/chat-list/chat-list.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { ChatActions } from '../store/chat.actions';
import { selectConversationsList, selectPresence } from '../store/chat.selectors';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  template: `
    <h1 class="mb-3 text-base font-medium">Support chats</h1>
    <div class="space-y-1">
      @for (conv of conversations(); track conv.id) {
        <div (click)="open(conv.id)"
             class="cursor-pointer rounded-md p-2 hover:bg-[--color-background-tertiary]">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium">{{ conv.participantAName }}</span>
            @if (conv.unreadCount > 0) {
              <span class="rounded-full bg-[--color-admin] px-1.5 py-0.5 text-[10px] text-white">{{ conv.unreadCount }}</span>
            }
          </div>
          <p class="truncate text-[11px] text-[--color-text-secondary]">{{ conv.lastMessagePreview }}</p>
        </div>
      }
    </div>
  `,
})
export class ChatListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  conversations = this.store.selectSignal(selectConversationsList);

  ngOnInit() {
    this.store.dispatch(ChatActions.loadConversations());
  }

  open(conversationId: string) {
    this.router.navigate(['/chat', conversationId]);
  }
}
```

---

## 💬 Step 4 — Chat Window

```typescript
// src/app/features/chat/chat-window/chat-window.component.ts
import { Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SocketService } from '../../../core/socket/socket.service';
import { ChatActions } from '../store/chat.actions';
import { selectMessagesForConversation, selectTypingForConversation } from '../store/chat.selectors';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="flex h-[480px] flex-col rounded-[--radius-card] border border-[--color-border-tertiary]">
      <div class="flex-1 space-y-1.5 overflow-y-auto p-3">
        @for (msg of messages(); track msg.id) {
          <div class="max-w-[70%] rounded-lg px-2.5 py-1.5 text-xs"
               [class]="isOwnMessage(msg.senderId) ? 'ml-auto bg-[--color-admin] text-white' : 'bg-[--color-background-tertiary]'">
            @if (msg.text) { {{ msg.text }} }
            @if (msg.fileUrl) {
              <img [src]="msg.fileUrl" alt="Chat attachment" class="max-h-32 rounded" />
            }
          </div>
        }
        @if (typingUsers().length) {
          <p class="text-[11px] italic text-[--color-text-tertiary]">Typing...</p>
        }
      </div>

      <div class="flex gap-1.5 border-t border-[--color-border-tertiary] p-2">
        <input type="file" #fileInput (change)="onFileSelected($event)" class="hidden" />
        <button (click)="fileInput.click()" class="rounded-md border border-[--color-border-secondary] px-2 text-xs">📎</button>
        <input [(ngModel)]="draft" (input)="onTyping()" (keydown.enter)="send()"
               placeholder="Reply as support agent..."
               class="flex-1 rounded-md border border-[--color-border-secondary] bg-[--color-background-tertiary] px-2.5 py-1.5 text-xs" />
        <button (click)="send()" class="rounded-md bg-[--color-admin] px-3 py-1.5 text-xs text-white">Send</button>
      </div>
    </div>
  `,
})
export class ChatWindowComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private socket = inject(SocketService);

  conversationId = this.route.snapshot.params['conversationId'];
  draft = signal('');
  currentAdminId = ''; // populated from selectCurrentAdmin in a real implementation

  messages = this.store.selectSignal(selectMessagesForConversation(this.conversationId));
  typingUsers = this.store.selectSignal(selectTypingForConversation(this.conversationId));

  ngOnInit() {
    this.socket.join(this.conversationId);
    this.socket.onHistory((messages) => {
      this.store.dispatch(ChatActions.messagesLoaded({ conversationId: this.conversationId, messages }));
    });
  }

  ngOnDestroy() {
    // Backend canAccess re-checks on every join — no explicit leave call required,
    // but emitting one is good hygiene for room cleanup on the server side
  }

  isOwnMessage(senderId: string): boolean {
    return senderId === this.currentAdminId;
  }

  onTyping() {
    this.socket.typing(this.conversationId);
  }

  send() {
    const text = this.draft();
    if (!text.trim()) return;

    const tempId = `temp-${Date.now()}`;
    this.store.dispatch(ChatActions.messageSentOptimistic({
      tempId,
      message: { id: tempId, conversationId: this.conversationId, senderId: this.currentAdminId, text, fileUrl: null, fileName: null, fileType: null, readAt: null, createdAt: new Date().toISOString() },
    }));

    this.socket.send({ conversationId: this.conversationId, text });
    this.socket.onAck(({ messageId, sentAt }) => {
      this.store.dispatch(ChatActions.messageAcked({ tempId, messageId, sentAt }));
    });

    this.draft.set('');
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.uploadAndSend(file);
  }

  private async uploadAndSend(file: File) {
    // Presigned upload flow — see Step 5
  }
}
```

> ⚠️ **`socket.onAck` is registered fresh inside `send()`, using `.once()` under the hood in the service.** This is deliberate — each send needs its own one-time ack listener correlated to that specific message. A persistent `.on()` listener registered once in `ngOnInit` would receive every ack for every message sent in this window, making `tempId` correlation ambiguous if a user sends multiple messages in quick succession before the first ack returns.

---

## 📎 Step 5 — File Attachments

```typescript
// src/app/features/chat/services/chat.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);

  getUploadUrl(conversationId: string, mimeType: string, fileSize: number, filename: string) {
    return this.http.post<{ data: { uploadUrl: string; fileUrl: string } }>(
      `${environment.apiUrl}/chat/upload`,
      { conversationId, mimeType, fileSize, filename },
    );
  }
}
```

```typescript
// chat-window.component.ts (completing uploadAndSend)
import { ChatService } from '../services/chat.service';

private chatService = inject(ChatService);

private async uploadAndSend(file: File) {
  const { data } = await this.chatService.getUploadUrl(
    this.conversationId, file.type, file.size, file.name,
  ).toPromise() as any;

  await fetch(data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });

  this.socket.send({
    conversationId: this.conversationId,
    fileUrl: data.fileUrl,
    fileType: file.type,
    fileName: file.name,
  });
}
```

> ⚠️ **The file upload itself goes directly to S3 via the presigned URL, not through the NestJS backend.** This matches the pattern established in backend Phase 3's `StorageService` — the backend only ever issues the presigned URL and validates type/size before doing so; it never proxies the raw file bytes. The 10MB limit and allowed MIME types are enforced server-side in `ChatService.uploadAttachment` from backend Phase 8 — this Angular code doesn't need to duplicate that validation, but showing a clear error if the presign request itself fails (e.g. file too large) is good UX.

---

## 📡 API Reference

| Method/Event | Endpoint or Socket Event | Purpose |
|---|---|---|
| GET | `/chat/conversations` | List admin support conversations |
| GET | `/chat/:id/messages` | Message history (fallback to REST if socket history is slow) |
| POST | `/chat/upload` | Presigned upload URL for attachments |
| WS `chat:join` | Socket | Join a conversation room |
| WS `chat:send` | Socket | Send a message or attachment |
| WS `chat:typing` | Socket | Broadcast typing indicator |
| WS `chat:read` | Socket | Mark messages as read |
| WS `chat:message` | Socket (incoming) | New message in joined room |
| WS `chat:presence` | Socket (incoming) | Presence change for any user |

---

## ✅ Verification Checklist

- [ ] Socket connects automatically after login (check Network tab WS frames) and disconnects on logout
- [ ] Joining a conversation loads the last 50 messages via `chat:history`
- [ ] Sending a message shows immediately with a "sending" visual state, then confirms once the ack arrives
- [ ] A message sent from a second browser tab (simulating the client or worker side) appears in the admin chat window in real time
- [ ] Typing indicator appears and auto-clears after 3 seconds of inactivity
- [ ] Presence dot reflects online/offline status correctly, including after a tab close (not just logout)
- [ ] File upload completes the presign → S3 PUT → socket send sequence and the recipient sees the image inline
- [ ] An admin can open a conversation tied to a `CANCELLED` booking — confirming the backend's admin bypass in `canAccess` works correctly, unlike the client/worker apps which would be blocked

---

## ⚠️ Common Pitfalls

> **Pitfall: registering socket event listeners multiple times across component re-mounts.**
> If `ChatWindowComponent` registers `socket.on('chat:message', ...)` directly (rather than relying on the single registration in `SocketService.connect()`), navigating between conversations repeatedly will stack duplicate listeners, causing each incoming message to dispatch multiple times. Keep all `.on()` registrations centralized in the service, called once per session.

> **Pitfall: forgetting the access token can rotate mid-session.**
> The socket authenticates once at connection time using whatever access token was valid then. If the HTTP interceptor from Admin Phase 2 silently refreshes the access token later in the session, the socket connection does not automatically pick up the new token — it remains authenticated with the original `jti`. This matches the documented limitation from backend Phase 8: a revoked token doesn't disconnect an already-open socket until reconnection. Don't try to solve this here; it's a known, accepted MVP trade-off.

---

## ➡️ Next Phase

Move to **Admin Phase 8 — Analytics**, the final admin phase, which surfaces the platform-wide KPIs referenced throughout the PRD's success metrics section.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md
