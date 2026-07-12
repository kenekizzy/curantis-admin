import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ChatState } from './chat.state';

export const selectChatState = createFeatureSelector<ChatState>('chat');
export const selectConversationsList = createSelector(selectChatState, (s) => s.conversations);
export const selectChatStatus = createSelector(selectChatState, (s) => s.status);
export const selectChatError = createSelector(selectChatState, (s) => s.error);
export const selectActiveConversationId = createSelector(selectChatState, (s) => s.activeConversationId);
export const selectPresence = createSelector(selectChatState, (s) => s.presence);

export const selectMessagesForConversation = (conversationId: string) =>
  createSelector(selectChatState, (s) => s.messages[conversationId] ?? []);

export const selectTypingForConversation = (conversationId: string) =>
  createSelector(selectChatState, (s) => s.typing[conversationId] ?? []);
