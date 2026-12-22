import { DisputesActions } from './disputes.actions';
import { disputesReducer } from './disputes.reducer';
import { Dispute, initialDisputesState } from './disputes.state';

const dispute: Dispute = {
  id: '1',
  bookingId: 'BK-441',
  clientName: 'Adaeze B.',
  workerName: 'Amaka J.',
  amountKobo: '1800000',
  raisedAt: '2026-06-08T10:00:00.000Z',
};

describe('disputesReducer', () => {
  it('sets status to loading on loadDisputes', () => {
    const state = disputesReducer(initialDisputesState, DisputesActions.loadDisputes());
    expect(state.status).toBe('loading');
  });

  it('stores the queue on loadDisputesSuccess', () => {
    const state = disputesReducer(initialDisputesState, DisputesActions.loadDisputesSuccess({ items: [dispute] }));
    expect(state.status).toBe('success');
    expect(state.queue).toEqual([dispute]);
  });

  it('sets error status and message on loadDisputesFailure', () => {
    const state = disputesReducer(initialDisputesState, DisputesActions.loadDisputesFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('sets status to loading on resolve', () => {
    const state = disputesReducer(
      initialDisputesState,
      DisputesActions.resolve({ bookingId: 'BK-441', decision: 'refund_client', outcome: 'Refunded in full' }),
    );
    expect(state.status).toBe('loading');
  });

  it('sets error status and message on resolveFailure', () => {
    const state = disputesReducer(initialDisputesState, DisputesActions.resolveFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
