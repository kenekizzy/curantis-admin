import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { selectAuthToken } from '../auth/auth.selectors';
import { ChatActions } from '../../features/chat/store/chat.actions';
import { ChatMessage, PresenceStatus } from '../../features/chat/store/chat.state';

const TYPING_TIMEOUT_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 60_000;

export interface SendMessagePayload {
  conversationId: string;
  text?: string;
  fileUrl?: string;
  fileType?: string;
  fileName?: string;
}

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

  disconnect(): void {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = null;
    this.socket?.disconnect();
    this.socket = null;
  }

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
