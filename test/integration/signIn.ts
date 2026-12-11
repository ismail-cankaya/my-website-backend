import { randomUUID } from "node:crypto";

import type { Express } from "express";
import request from "supertest";

import { createAdmin } from "../../src/modules/users/users.service.js";
import type { PublicUser } from "../../src/modules/users/users.types.js";

// The site's address, as in .env.test.example (FRONTEND_URL). Write requests
// must carry it in the Origin header, like a browser on the site would.
export const TEST_ORIGIN = "http://localhost:3000";

type SignedIn = {
  // Keeps the session cookie between requests, like a browser.
  agent: ReturnType<typeof request.agent>;
  user: PublicUser;
};

/**
 * Opens a new admin account and signs it in. Every call makes a fresh account,
 * so two admins can be signed in at once (for edit conflicts).
 */
export async function signIn(app: Express, name = "Admin"): Promise<SignedIn> {
  const email = `admin-${randomUUID()}@example.com`;
  const password = "a-long-test-password";
  const user = await createAdmin({ email, name, password });

  // Every request of this agent carries the Origin header.
  const agent = request.agent(app).set("Origin", TEST_ORIGIN);
  const response = await agent.post("/api/v1/auth/login").send({ email, password });
  if (response.status !== 200) throw new Error(`Sign-in failed with ${response.status}`);

  return { agent, user };
}

// The signed-in client the admin tests send their requests with.
export type Agent = Awaited<ReturnType<typeof signIn>>["agent"];
