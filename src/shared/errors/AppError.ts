type AppErrorOptions = {
  code: string;
  message: string;
  status: number;
};

/**
 * An error the API expects and knows how to answer: it carries the HTTP status
 * and a stable code the frontend can translate (e.g. "NOT_FOUND").
 */
export class AppError extends Error {
  readonly code: string;
  readonly status: number;

  constructor({ code, message, status }: AppErrorOptions) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
  }
}
