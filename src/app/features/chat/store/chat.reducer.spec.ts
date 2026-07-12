import { ChatActions } from './chat.actions';
import { chatReducer } from './chat.reducer';
import { ChatConversation, ChatMessage, initialChatState } from './chat.state';

const conversation: ChatConversation = {
  id: 'conv-1',
  bookingId: 'BK-450',
  participantAName: 'Tunde K.',
  participantBName: 'Emeka O.',
  lastMessagePreview: 'Thanks for the update',
  unreadCount: 2,
};

const message: ChatMessage = {
  id: 'm1',
  conversationId: 'conv-1',
  senderId: 'admin-1',
  text: 'How can I help?',
  fileUrl: null,
  fileName: null,
  fileType: null,
  readAt: null,
  createdAt: '2026-07-12T09:00:00.000Z',
};

describe('chatReducer', () => {
  it('sets status to loading on loadConversations', () => {
    const state = chatReducer(initialChatState, ChatActions.loadConversations());
    expect(state.status).toBe('loading');
  });

  it('stores conversations on loadConversationsSuccess', () => {
    const state = chatReducer(initialChatState, ChatActions.loadConversationsSuccess({ items: [conversation] }));
    expect(state.status).toBe('success');
    expect(state.conversations).toEqual([conversation]);
  });

  it('sets error status and message on loadConversationsFailure', () => {
    const state = chatReducer(initialChatState, ChatActions.loadConversationsFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('sets the active conversation on openConversation', () => {
    const state = chatReducer(initialChatState, ChatActions.openConversation({ conversationId: 'conv-1' }));
    expect(state.activeConversationId).toBe('conv-1');
  });

  it('stores history on messagesLoaded', () => {
    const state = chatReducer(initialChatState, ChatActions.messagesLoaded({ conversationId: 'conv-1', messages: [message] }));
    expect(state.messages['conv-1']).toEqual([message]);
  });

  it('appends an incoming message on messageReceived', () => {
    const loaded = chatReducer(initialChatState, ChatActions.messagesLoaded({ conversationId: 'conv-1', messages: [message] }));
    const incoming: ChatMessage = { ...message, id: 'm2', text: 'Got it, thanks' };
    const state = chatReducer(loaded, ChatActions.messageReceived({ message: incoming }));
    expect(state.messages['conv-1']).toEqual([message, incoming]);
  });

  it('adds an optimistic message with a sending status', () => {
    const state = chatReducer(
      initialChatState,
      ChatActions.messageSentOptimistic({ tempId: 'temp-1', message: { ...message, id: 'temp-1' } }),
    );
    expect(state.messages['conv-1'][0].status).toBe('sending');
    expect(state.messages['conv-1'][0].id).toBe('temp-1');
  });

  it('reconciles the optimistic message on messageAcked', () => {
    const optimistic = chatReducer(
      initialChatState,
      ChatActions.messageSentOptimistic({ tempId: 'temp-1', message: { ...message, id: 'temp-1' } }),
    );
    const state = chatReducer(
      optimistic,
      ChatActions.messageAcked({ tempId: 'temp-1', messageId: 'm99', sentAt: '2026-07-12T09:01:00.000Z' }),
    );
    expect(state.messages['conv-1'][0].id).toBe('m99');
    expect(state.messages['conv-1'][0].status).toBe('sent');
    expect(state.messages['conv-1'][0].createdAt).toBe('2026-07-12T09:01:00.000Z');
  });

  it('adds and removes a typing user', () => {
    const started = chatReducer(initialChatState, ChatActions.typingStarted({ conversationId: 'conv-1', userId: 'u1' }));
    expect(started.typing['conv-1']).toEqual(['u1']);

    const stopped = chatReducer(started, ChatActions.typingStopped({ conversationId: 'conv-1', userId: 'u1' }));
    expect(stopped.typing['conv-1']).toEqual([]);
  });

  it('stores presence updates', () => {
    const state = chatReducer(initialChatState, ChatActions.presenceUpdated({ userId: 'u1', status: 'online' }));
    expect(state.presence['u1']).toBe('online');
  });
});
