import { VerificationActions } from './verification.actions';
import { verificationReducer } from './verification.reducer';
import { VerificationSubmission, initialVerificationState } from './verification.state';

const submission: VerificationSubmission = {
  id: '1',
  userId: 'u1',
  workerName: 'Amaka J.',
  workerType: 'HW',
  nin: null,
  idDocUrl: 'https://example.com/id.jpg',
  selfieUrl: 'https://example.com/selfie.jpg',
  status: 'PENDING',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('verificationReducer', () => {
  it('sets status to loading on loadQueue', () => {
    const state = verificationReducer(initialVerificationState, VerificationActions.loadQueue());
    expect(state.status).toBe('loading');
  });

  it('stores items on loadQueueSuccess', () => {
    const state = verificationReducer(initialVerificationState, VerificationActions.loadQueueSuccess({ items: [submission] }));
    expect(state.status).toBe('success');
    expect(state.queue).toEqual([submission]);
  });

  it('sets error status and message on loadQueueFailure', () => {
    const state = verificationReducer(initialVerificationState, VerificationActions.loadQueueFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('sets selected from the matching submission on selectSubmission', () => {
    const loaded = verificationReducer(initialVerificationState, VerificationActions.loadQueueSuccess({ items: [submission] }));
    const state = verificationReducer(loaded, VerificationActions.selectSubmission({ id: '1' }));
    expect(state.selected).toEqual(submission);
  });

  it('sets status to loading on review', () => {
    const state = verificationReducer(initialVerificationState, VerificationActions.review({ id: '1', decision: 'approve' }));
    expect(state.status).toBe('loading');
  });

  it('sets error status and message on reviewFailure', () => {
    const state = verificationReducer(initialVerificationState, VerificationActions.reviewFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
