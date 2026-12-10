import { prisma } from "../../database/prisma.js";
import type { User } from "../../generated/prisma/client.js";

type NewUserRow = { email: string; name: string; passwordHash: string };

export async function findUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { id } });
}

export async function createUser(row: NewUserRow): Promise<User> {
  return prisma.user.create({ data: row });
}

// A new password also moves tokenVersion on: sessions signed with the old
// version no longer match, so every older session ends at once.
export async function updatePassword(id: string, passwordHash: string): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: { passwordHash, tokenVersion: { increment: 1 } },
  });
}
