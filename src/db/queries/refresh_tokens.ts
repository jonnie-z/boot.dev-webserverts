import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewRefreshToken, refresh_tokens } from "../schema.js";

export async function createRefreshToken(refreshToken: NewRefreshToken) {
  const [result] = await db
    .insert(refresh_tokens)
    .values(refreshToken)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function updateRefreshToken(refreshToken: NewRefreshToken) {
    await db
        .update(refresh_tokens)
        .set(refreshToken)
        .where(eq(refresh_tokens.token, refreshToken.token));
}

export async function getRefreshToken(token: string) {
    const [result] = await db
        .select()
        .from(refresh_tokens)
        .where(eq(refresh_tokens.token, token));
    return result;
}