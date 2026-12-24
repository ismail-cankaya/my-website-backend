import type { Request, Response } from "express";

import { getValidated } from "../../shared/middleware/validate.js";
import { profileQuerySchema, saveProfileBodySchema } from "./profile.schema.js";
import { getAdminProfile, getProfile, saveProfile } from "./profile.service.js";

export async function showProfile(_request: Request, response: Response): Promise<void> {
  const { locale } = getValidated(response, "query", profileQuerySchema);
  response.json({ data: await getProfile(locale) });
}

export async function showAdminProfile(_request: Request, response: Response): Promise<void> {
  response.json({ data: await getAdminProfile() });
}

export async function updateProfile(_request: Request, response: Response): Promise<void> {
  const input = getValidated(response, "body", saveProfileBodySchema);
  response.json({ data: await saveProfile(input) });
}
