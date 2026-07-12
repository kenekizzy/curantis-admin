export type PresenceStatus = 'online' | 'offline' | 'away';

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
