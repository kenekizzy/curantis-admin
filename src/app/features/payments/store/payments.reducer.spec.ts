import { PaymentsActions } from './payments.actions';
import { paymentsReducer } from './payments.reducer';
import { AdminTransaction, PayoutQueueItem, initialPaymentsState } from './payments.state';

const transaction: AdminTransaction = {
  id: '1',
  bookingId: 'BK-450',
  amountKobo: '6000000',
  gateway: 'PAYSTACK',
  gatewayRef: 'ref_123',
  status: 'SUCCESSFUL',
  paidAt: '2026-07-11T09:52:00.000Z',
};

const payout: PayoutQueueItem = {
  bookingId: 'BK-450',
  workerName: 'Emeka O.',
  amountKobo: '5400000',
  releaseAt: '2026-07-13T09:52:00.000Z',
  status: 'SCHEDULED',
};

describe('paymentsReducer', () => {
  it('sets status to loading on loadTransactions', () => {
    const state = paymentsReducer(initialPaymentsState, PaymentsActions.loadTransactions());
    expect(state.status).toBe('loading');
  });

  it('stores transactions and GMV summary on loadTransactionsSuccess', () => {
    const gmvSummary = { gmvKobo: '7400000000', commissionKobo: '740000000' };
    const state = paymentsReducer(
      initialPaymentsState,
      PaymentsActions.loadTransactionsSuccess({ items: [transaction], gmvSummary }),
    );
    expect(state.status).toBe('success');
    expect(state.transactions).toEqual([transaction]);
    expect(state.gmvSummary).toEqual(gmvSummary);
  });

  it('sets error status and message on loadTransactionsFailure', () => {
    const state = paymentsReducer(initialPaymentsState, PaymentsActions.loadTransactionsFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('stores payouts on loadPayoutsSuccess', () => {
    const state = paymentsReducer(initialPaymentsState, PaymentsActions.loadPayoutsSuccess({ items: [payout] }));
    expect(state.status).toBe('success');
    expect(state.payouts).toEqual([payout]);
  });

  it('sets error status and message on holdPayoutFailure', () => {
    const state = paymentsReducer(initialPaymentsState, PaymentsActions.holdPayoutFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });

  it('sets error status and message on issueRefundFailure', () => {
    const state = paymentsReducer(initialPaymentsState, PaymentsActions.issueRefundFailure({ error: 'amount exceeds original payment' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('amount exceeds original payment');
  });
});
