import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, users } from "../schema.js";

export async function createUser(user: NewUser) {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function updateUser(user: NewUser) {
  const [result] = await db
    .update(users)
    .set(user)
    .where(eq(users.id, user.id!))
    .returning();
  return result;
}

export async function getUserByEmail(email: string) {
  const [result] = await db
    .select()
    .from(users)
    .where(eq(users.email, email));
  return result;
}

export async function getUserById(id: string) {
  const [result] = await db
    .select()
    .from(users)
    .where(eq(users.id, id));
  return result;
}

export type UpgradeUserParams = Omit<NewUser, "email">;

export async function upgradeUser(updatedUser: UpgradeUserParams) {
  const [result] = await db
    .update(users)
    .set(updatedUser)
    .where(eq(users.id, updatedUser.id!))
    .returning();
  return result;
}

export async function deleteUsers() {
  await db.delete(users);
}