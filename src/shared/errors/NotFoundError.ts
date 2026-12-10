import { AppError } from "./AppError.js";

export class NotFoundError extends AppError {
  constructor(message: string) {
    super({ code: "NOT_FOUND", message, status: 404 });
  }
}
