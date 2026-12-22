import { Routes } from '@angular/router';

// Lazy-loaded from app.routes.ts with no role guard — any admin can open support chat.
// 'chat' NgRx state/effects are registered on the shell route in app.routes.ts,
// not here — see the comment there for why (sidebar unread badge needs it to
// persist across the whole session, not just while a /chat route is active).
export const CHAT_ROUTES: Routes = [
  {
    path: '',
    children: [
      { path: '', loadComponent: () => import('./chat-list/chat-list.component').then((m) => m.ChatListComponent) },
      {
        path: ':conversationId',
        loadComponent: () => import('./chat-window/chat-window.component').then((m) => m.ChatWindowComponent),
      },
    ],
  },
];
