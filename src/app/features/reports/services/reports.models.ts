import { AdminReport } from '../store/reports.state';

// Request/response DTOs for `/admin/reports`.
export interface ListReportsResponse {
  data: AdminReport[];
}

// Body for PATCH /admin/reports/:id.
export interface UpdateReportRequest {
  status: string;
  outcome?: string;
}
