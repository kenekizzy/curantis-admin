// Shape of the admin chat NgRx feature store: conversation list, per-conversation message
// threads, live typing/presence indicators, and the async status of the initial load.
// Real-time updates (messages, typing, presence) arrive over Socket.io, not HTTP.

// Presence values pushed by the server over the 'chat:presence' socket event.
export type PresenceStatus = 'online' | 'offline' | 'away';

// A single chat message. `status` is only set client-side for messages this admin just
// sent — 'sending' while awaiting the server ack, 'sent' once acked — and is absent
// entirely for messages that arrived from the server (history or another party's sends).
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

// Summary row shown in the conversation list. Note there are no participant user IDs here,
// only display names — presence/typing UI has to key off IDs learned elsewhere (e.g. the
// current admin's own ID, or IDs embedded in messages/typing events), not off this object.
export interface ChatConversation {
  id: string;
  bookingId: string | null;
  participantAName: string;
  participantBName: string;
  lastMessagePreview: string;
  unreadCount: number;
}

// `messages` and `typing` are keyed by conversationId so multiple conversations' state can
// live side by side without each component needing its own store slice.
export interface ChatState {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  typing: Record<string, string[]>;
  presence: Record<string, PresenceStatus>;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialChatState: ChatState = {
  conversations: [],
  activeConversationId: null,
  messages: {},
  typing: {},
  presence: {},
  status: 'idle',
  error: null,
};
