import { TestBed } from '@angular/core/testing';
import { provideStore } from '@ngrx/store';
import { authReducer } from '../auth/auth.reducer';
import { SocketService } from './socket.service';

describe('SocketService', () => {
  let service: SocketService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideStore({ auth: authReducer })],
    });
    service = TestBed.inject(SocketService);
  });

  it('does not throw when connecting without an auth token', () => {
    expect(() => service.connect()).not.toThrow();
  });

  it('no-ops join/send/typing/markRead before a socket connection exists', () => {
    expect(() => service.join('conv-1')).not.toThrow();
    expect(() => service.send({ conversationId: 'conv-1', text: 'hi' })).not.toThrow();
    expect(() => service.typing('conv-1')).not.toThrow();
    expect(() => service.markRead('conv-1', new Date().toISOString())).not.toThrow();
  });

  it('no-ops disconnect when never connected', () => {
    expect(() => service.disconnect()).not.toThrow();
  });
});
