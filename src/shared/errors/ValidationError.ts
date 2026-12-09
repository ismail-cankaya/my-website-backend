import { AppError } from "./AppError.js";

export class ValidationError extends AppError {
  constructor(message: string) {
    super({ code: "VALIDATION_ERROR", message, status: 400 });
  }
}
