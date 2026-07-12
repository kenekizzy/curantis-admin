import { ReportsActions } from './reports.actions';
import { reportsReducer } from './reports.reducer';
import { AdminReport, initialReportsState } from './reports.state';

const report: AdminReport = {
  id: '1',
  reporterId: 'u1',
  reporterName: 'Ngozi P.',
  accusedId: 'u2',
  accusedName: 'Amaka J.',
  category: 'safety_concern',
  description: 'Worker left the client unattended',
  imageUrls: [],
  status: 'OPEN',
  isSafeguarding: true,
  createdAt: '2026-07-01T08:00:00.000Z',
};

describe('reportsReducer', () => {
  it('sets status to loading on loadReports', () => {
    const state = reportsReducer(initialReportsState, ReportsActions.loadReports());
    expect(state.status).toBe('loading');
  });

  it('stores items on loadReportsSuccess', () => {
    const state = reportsReducer(initialReportsState, ReportsActions.loadReportsSuccess({ items: [report] }));
    expect(state.status).toBe('success');
    expect(state.items).toEqual([report]);
  });

  it('sets error status and message on loadReportsFailure', () => {
    const state = reportsReducer(initialReportsState, ReportsActions.loadReportsFailure({ error: 'boom' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('boom');
  });

  it('sets error status and message on updateReportFailure', () => {
    const state = reportsReducer(initialReportsState, ReportsActions.updateReportFailure({ error: 'nope' }));
    expect(state.status).toBe('error');
    expect(state.error).toBe('nope');
  });
});
