/** Which input was wrong and why: { path: "locale", message: "Invalid option" }. */
export type ErrorDetail = {
  path: string;
  message: string;
};

type AppErrorOptions = {
  code: string;
  message: string;
  status: number;
  details?: ErrorDetail[];
};

/**
 * An error the API expects and knows how to answer: it carries the HTTP status
 * and a stable code the frontend can translate (e.g. "NOT_FOUND").
 */
export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: ErrorDetail[];

  constructor({ code, message, status, details }: AppErrorOptions) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
    this.details = details;
  }
}
