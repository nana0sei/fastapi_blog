/** One entry of FastAPI's 422 validation error list */
export interface ValidationErrorItem {
  loc: (string | number)[];
  msg: string;
  type: string;
}

/** Raw error body FastAPI sends: `HTTPException` gives a string, validation gives a list */
export interface ApiErrorBody {
  detail: string | ValidationErrorItem[];
}

/** Normalised error every API call rejects with (see lib/api-client.ts) */
export interface ApiError {
  /** HTTP status, or `null` when the server couldn't be reached */
  status: number | null;
  message: string;
  /** Field name → message, filled from 422 responses */
  fieldErrors: Record<string, string>;
}
