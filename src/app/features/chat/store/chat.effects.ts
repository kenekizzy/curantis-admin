import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { ChatActions } from './chat.actions';
import { ChatService } from '../services/chat.service';

// Deliberately the only effect in the chat feature: the conversation list is
// the one piece of chat state that's fetched over HTTP. Messages, typing, and
// presence arrive as live socket events dispatched by SocketService, so they
// have no effect of their own.
@Injectable()
export class ChatEffects {
  private actions$ = inject(Actions);
  private chatService = inject(ChatService);

  loadConversations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ChatActions.loadConversations),
      switchMap(() =>
        this.chatService.listConversations().pipe(
          map((res) => ChatActions.loadConversationsSuccess({ items: res.data })),
          catchError((err) => of(ChatActions.loadConversationsFailure({ error: err.message ?? 'Failed to load conversations' }))),
        ),
      ),
    ),
  );
}
