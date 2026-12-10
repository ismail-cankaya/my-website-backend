import { AppError } from "./AppError.js";

// INVALID_CREDENTIALS: wrong email or password at sign-in.
// UNAUTHENTICATED: no valid session for a request that needs one.
type UnauthorizedCode = "INVALID_CREDENTIALS" | "UNAUTHENTICATED";

export class UnauthorizedError extends AppError {
  constructor(code: UnauthorizedCode, message: string) {
    super({ code, message, status: 401 });
  }
}
