import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListConversationsResponse, UploadUrlResponse } from './chat.models';

// The two HTTP calls chat needs. Message send/receive/typing/presence are
// handled by SocketService instead — this service only covers the initial
// conversation list and the presigned-upload handshake.
@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/chat`;

  listConversations(): Observable<ListConversationsResponse> {
    return this.http.get<ListConversationsResponse>(`${this.base}/conversations`);
  }

  getUploadUrl(conversationId: string, mimeType: string, fileSize: number, filename: string): Observable<UploadUrlResponse> {
    return this.http.post<UploadUrlResponse>(`${this.base}/upload`, { conversationId, mimeType, fileSize, filename });
  }
}
