import { Routes } from '@angular/router';
import { provideState } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { chatReducer } from './store/chat.reducer';
import { ChatEffects } from './store/chat.effects';

export const CHAT_ROUTES: Routes = [
  {
    path: '',
    providers: [provideState('chat', chatReducer), provideEffects([ChatEffects])],
    children: [
      { path: '', loadComponent: () => import('./chat-list/chat-list.component').then((m) => m.ChatListComponent) },
      {
        path: ':conversationId',
        loadComponent: () => import('./chat-window/chat-window.component').then((m) => m.ChatWindowComponent),
      },
    ],
  },
];
