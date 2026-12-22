import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ChatState } from './chat.state';

// Standard feature-slice selectors, plus two selector factories below for the
// per-conversation slices of messages/typing state.
export const selectChatState = createFeatureSelector<ChatState>('chat');
export const selectConversationsList = createSelector(selectChatState, (s) => s.conversations);
export const selectChatStatus = createSelector(selectChatState, (s) => s.status);
export const selectChatError = createSelector(selectChatState, (s) => s.error);
export const selectActiveConversationId = createSelector(selectChatState, (s) => s.activeConversationId);
export const selectPresence = createSelector(selectChatState, (s) => s.presence);

// Factory (not a plain selector) since each conversation needs its own
// memoized selector instance, keyed by the id passed in from the component.
export const selectMessagesForConversation = (conversationId: string) =>
  createSelector(selectChatState, (s) => s.messages[conversationId] ?? []);

export const selectTypingForConversation = (conversationId: string) =>
  createSelector(selectChatState, (s) => s.typing[conversationId] ?? []);
