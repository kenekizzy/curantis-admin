import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ChatService } from './chat.service';
import { ListConversationsResponse, UploadUrlResponse } from './chat.models';

describe('ChatService', () => {
  let service: ChatService;
  let httpMock: HttpTestingController;
  const base = `${environment.apiUrl}/chat`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ChatService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('requests the list of support conversations', () => {
    const response: ListConversationsResponse = { data: [] };

    service.listConversations().subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(`${base}/conversations`);
    expect(req.request.method).toBe('GET');
    req.flush(response);
  });

  it('requests a presigned upload URL with the file metadata', () => {
    const response: UploadUrlResponse = { data: { uploadUrl: 'https://s3/put', fileUrl: 'https://s3/get' } };

    service.getUploadUrl('conv-1', 'image/png', 1024, 'photo.png').subscribe((res) => expect(res).toEqual(response));

    const req = httpMock.expectOne(`${base}/upload`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ conversationId: 'conv-1', mimeType: 'image/png', fileSize: 1024, filename: 'photo.png' });
    req.flush(response);
  });
});
