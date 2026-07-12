import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ListConversationsResponse, UploadUrlResponse } from './chat.models';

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
