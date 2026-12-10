import { AppError } from "./AppError.js";

// A rate limit was reached; the client should wait (see the Retry-After header).
export class TooManyRequestsError extends AppError {
  constructor(message: string) {
    super({ code: "TOO_MANY_REQUESTS", message, status: 429 });
  }
}
