import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { ChatActions } from './chat.actions';
import { ChatService } from '../services/chat.service';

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
