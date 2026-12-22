import { createReducer, on } from '@ngrx/store';
import { ChatActions } from './chat.actions';
import { initialChatState } from './chat.state';

// Most of this reducer responds to socket-driven actions (messageReceived,
// typingStarted/Stopped, presenceUpdated) rather than HTTP effects — see
// SocketService for where those get dispatched.
export const chatReducer = createReducer(
  initialChatState,
  on(ChatActions.loadConversations, (state) => ({ ...state, status: 'loading' as const, error: null })),
  on(ChatActions.loadConversationsSuccess, (state, { items }) => ({
    ...state,
    conversations: items,
    status: 'success' as const,
  })),
  on(ChatActions.loadConversationsFailure, (state, { error }) => ({ ...state, status: 'error' as const, error })),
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
  // Appends a local-only message stamped with the client-generated tempId and
  // status 'sending', shown immediately before the server has acked it.
  on(ChatActions.messageSentOptimistic, (state, { tempId, message }) => ({
    ...state,
    messages: {
      ...state.messages,
      [message.conversationId]: [
        ...(state.messages[message.conversationId] ?? []),
        { ...message, id: tempId, status: 'sending' as const },
      ],
    },
  })),
  // Finds the optimistic entry by tempId (searching all conversations since the
  // ack doesn't carry a conversationId) and swaps in the server-assigned id/timestamp.
  on(ChatActions.messageAcked, (state, { tempId, messageId, sentAt }) => {
    const updated = { ...state.messages };
    for (const [convId, msgs] of Object.entries(updated)) {
      const idx = msgs.findIndex((m) => m.id === tempId);
      if (idx !== -1) {
        updated[convId] = [
          ...msgs.slice(0, idx),
          { ...msgs[idx], id: messageId, createdAt: sentAt, status: 'sent' as const },
          ...msgs.slice(idx + 1),
        ];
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
