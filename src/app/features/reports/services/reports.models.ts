import { AdminReport } from '../store/reports.state';

export interface ListReportsResponse {
  data: AdminReport[];
}

export interface UpdateReportRequest {
  status: string;
  outcome?: string;
}
