// Response envelopes of the NestJS API (see api/src/common/types/error-response.ts).
// Types only, so both server and client code can import them.

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiErrorDetail {
  /** Dot path to the invalid value (`email`); `null` for the whole body. */
  field: string | null;
  /** Machine-readable reason, e.g. `too_small`, `unrecognized_keys`. */
  code: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}
