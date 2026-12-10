import { AppError, type ErrorDetail } from "./AppError.js";

// The request did not match its schema. `details` names every wrong field.
export class ValidationError extends AppError {
  constructor(message: string, details?: ErrorDetail[]) {
    super({ code: "VALIDATION_ERROR", message, status: 400, details });
  }
}
