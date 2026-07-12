import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ChatConversation, ChatMessage, PresenceStatus } from './chat.state';

export const ChatActions = createActionGroup({
  source: 'AdminChat',
  events: {
    'Load Conversations': emptyProps(),
    'Load Conversations Success': props<{ items: ChatConversation[] }>(),
    'Load Conversations Failure': props<{ error: string }>(),
    'Open Conversation': props<{ conversationId: string }>(),
    'Messages Loaded': props<{ conversationId: string; messages: ChatMessage[] }>(),
    'Message Received': props<{ message: ChatMessage }>(),
    'Message Sent Optimistic': props<{ tempId: string; message: ChatMessage }>(),
    'Message Acked': props<{ tempId: string; messageId: string; sentAt: string }>(),
    'Typing Started': props<{ conversationId: string; userId: string }>(),
    'Typing Stopped': props<{ conversationId: string; userId: string }>(),
    'Presence Updated': props<{ userId: string; status: PresenceStatus }>(),
  },
});
