import { AppError, type ErrorDetail } from "./AppError.js";

// EDIT_CONFLICT: someone else saved the draft since it was read (stale version).
// SLUG_TAKEN: another item already uses the address, in any language.
// NOT_PUBLISHED: taking down something that is not on the site.
// NEVER_PUBLISHED: discarding changes when there is no published version to go back to.
// MEDIA_IN_USE: deleting a file that some content still shows.
type ConflictCode =
  "EDIT_CONFLICT" | "SLUG_TAKEN" | "NOT_PUBLISHED" | "NEVER_PUBLISHED" | "MEDIA_IN_USE";

// The request is valid, but it clashes with the current state of the data.
export class ConflictError extends AppError {
  constructor(code: ConflictCode, message: string, details?: ErrorDetail[]) {
    super({ code, message, status: 409, details });
  }
}
