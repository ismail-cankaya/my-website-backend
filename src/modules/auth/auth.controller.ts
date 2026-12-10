import type { Request, Response } from "express";

import { getAuthenticatedUser } from "../../shared/middleware/requireAuth.js";
import { getValidated } from "../../shared/middleware/validate.js";
import { loginBodySchema } from "./auth.schema.js";
import { login } from "./auth.service.js";
import { clearSessionCookie, setSessionCookie } from "./sessionCookie.js";

export async function signIn(_request: Request, response: Response): Promise<void> {
  const credentials = getValidated(response, "body", loginBodySchema);
  const { user, token } = await login(credentials);

  setSessionCookie(response, token);
  response.json({ data: { user } });
}

// Always 204: signing out when already signed out is not an error.
export function signOut(_request: Request, response: Response): void {
  clearSessionCookie(response);
  response.status(204).end();
}

export function showMe(_request: Request, response: Response): void {
  response.json({ data: { user: getAuthenticatedUser(response) } });
}
