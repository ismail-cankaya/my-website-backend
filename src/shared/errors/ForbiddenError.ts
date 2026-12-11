import { AppError } from "./AppError.js";

// FORBIDDEN_ORIGIN: a write request that did not start on the site itself (CSRF guard).
type ForbiddenCode = "FORBIDDEN_ORIGIN";

// The request is understood, but this caller is not allowed to make it.
export class ForbiddenError extends AppError {
  constructor(code: ForbiddenCode, message: string) {
    super({ code, message, status: 403 });
  }
}
