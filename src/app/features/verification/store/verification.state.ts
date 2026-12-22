// One worker/student's identity verification submission. `idDocUrl`/`selfieUrl`
// are 7-day presigned S3 URLs — always request a fresh queue load rather than
// caching this long-term, or the images will 403 once the link expires.
export interface VerificationSubmission {
  id: string;
  userId: string;
  workerName: string;
  workerType: 'HW' | 'HS';
  nin: string | null;
  idDocUrl: string;
  selfieUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: string;
}

export interface VerificationState {
  queue: VerificationSubmission[];
  selected: VerificationSubmission | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
}

export const initialVerificationState: VerificationState = {
  queue: [],
  selected: null,
  status: 'idle',
  error: null,
};
