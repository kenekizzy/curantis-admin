import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { selectAuthToken } from '../auth/auth.selectors';
import { ChatActions } from '../../features/chat/store/chat.actions';
import { ChatMessage, PresenceStatus } from '../../features/chat/store/chat.state';

const TYPING_TIMEOUT_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 60_000;

// Payload shape for a `chat:send` socket emit — either `text`, or a `fileUrl`
// plus its type/name for an attachment (never both empty).
export interface SendMessagePayload {
  conversationId: string;
  text?: string;
  fileUrl?: string;
  fileType?: string;
  fileName?: string;
}

// Thin wrapper around the socket.io-client connection to the chat gateway.
// Owns the ONE socket for the whole session: AuthEffects calls connect()/
// disconnect() on login/logout, and ChatWindowComponent/ChatListComponent call
// the emit methods (join/send/typing/markRead) and register callbacks
// (onHistory/onAck) for the conversation they're currently showing. Incoming
// `chat:message`/`chat:typing`/`chat:presence` events are dispatched straight
// into the NgRx chat store from here, since they can arrive for any
// conversation regardless of which one is on screen.
@Injectable({ providedIn: 'root' })
export class SocketService {
  private store = inject(Store);
  private socket: Socket | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  // Connect once per login session (called from AuthEffects) — not once per chat
  // component mount, or navigating away from and back to chat would open duplicate sockets.
  connect(): void {
    const token = this.store.selectSignal(selectAuthToken)();
    if (!token || this.socket?.connected) return;

    this.socket = io(`${environment.wsUrl}/chat`, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('chat:message', ({ message }: { message: ChatMessage }) => {
      this.store.dispatch(ChatActions.messageReceived({ message }));
    });

    this.socket.on('chat:typing', ({ userId, conversationId }: { userId: string; conversationId: string }) => {
      this.store.dispatch(ChatActions.typingStarted({ conversationId, userId }));
      setTimeout(() => this.store.dispatch(ChatActions.typingStopped({ conversationId, userId })), TYPING_TIMEOUT_MS);
    });

    this.socket.on('chat:presence', ({ userId, status }: { userId: string; status: PresenceStatus }) => {
      this.store.dispatch(ChatActions.presenceUpdated({ userId, status }));
    });

    this.heartbeatInterval = setInterval(() => this.socket?.emit('chat:heartbeat'), HEARTBEAT_INTERVAL_MS);
  }

  // Called on logout — stops the heartbeat and drops the connection entirely
  // rather than just unsubscribing from events, since the session is ending.
  disconnect(): void {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = null;
    this.socket?.disconnect();
    this.socket = null;
  }

  // Joins a conversation's room so this connection starts receiving its events.
  join(conversationId: string): void {
    this.socket?.emit('chat:join', { conversationId });
  }

  send(payload: SendMessagePayload): void {
    this.socket?.emit('chat:send', payload);
  }

  typing(conversationId: string): void {
    this.socket?.emit('chat:typing', { conversationId });
  }

  markRead(conversationId: string, lastReadAt: string): void {
    this.socket?.emit('chat:read', { conversationId, lastReadAt });
  }

  // One-shot: fires once with the last 50 messages right after a `join`, then
  // the callback keeps listening for any further `chat:history` pushes.
  onHistory(callback: (messages: ChatMessage[]) => void): void {
    this.socket?.on('chat:history', ({ messages }: { messages: ChatMessage[] }) => callback(messages));
  }

  // Registered fresh per send (.once()) rather than once in ngOnInit — a persistent
  // listener would receive every ack for every message sent in the window, making
  // tempId correlation ambiguous if multiple sends are in flight at once.
  onAck(callback: (data: { messageId: string; sentAt: string }) => void): void {
    this.socket?.once('chat:message:ack', callback);
  }
}
