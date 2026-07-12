import { AdminBooking, BookingLogEntry } from '../store/bookings.state';

export interface ListBookingsQuery {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page: number;
  limit: number;
}

export interface ListBookingsResponse {
  data: AdminBooking[];
  meta: { total: number; page: number; limit: number };
}

export interface BookingDetailResponse {
  data: AdminBooking & { logs: BookingLogEntry[] };
}

export interface ForceCancelRequest {
  reason: string;
}
