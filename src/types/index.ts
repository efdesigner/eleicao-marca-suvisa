export interface Brand {
  id: 'A' | 'B';
  name: string;
  imageUrl: string;
}

export interface VoteResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface CheckResponse {
  eligible: boolean;
  alreadyVoted: boolean;
}

export interface ResultsResponse {
  A: number;
  B: number;
  total: number;
  percentA: number;
  percentB: number;
}

export interface AdminUploadResponse {
  success: boolean;
  message: string;
  count: number;
}

export interface AdminResetResponse {
  success: boolean;
  message: string;
}

