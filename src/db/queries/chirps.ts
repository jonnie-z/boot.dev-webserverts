import { eq, desc } from "drizzle-orm";
import { db } from "../index.js";
import { NewChirp, chirps } from "../schema.js";

export async function createChirp(chirp: NewChirp) {
  const [result] = await db
    .insert(chirps)
    .values(chirp)
    .onConflictDoNothing()
    .returning();
  return result;
}

export async function getChirps(sortDesc: boolean = false) {
    let result;
    
    if (sortDesc) {
      result = await db
        .select()
        .from(chirps)
        .orderBy(desc(chirps.createdAt));
    } else {
      result = await db
        .select()
        .from(chirps);
    }

    return result;
}

export async function getChirpsByUserId(userId: string, sortDesc: boolean = false) {
  let result;
  
  if (sortDesc) {
    result = await db
      .select()
      .from(chirps)
      .where(eq(chirps.userId, userId))
      .orderBy(desc(chirps.createdAt));
  } else {
    result = await db
      .select()
      .from(chirps)
      .where(eq(chirps.userId, userId));
  }

  return result;
}

export async function getChirp(id: string) {
    const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
    return result;
}

export async function deleteChirp(id: string) {
  await db.delete(chirps).where(eq(chirps.id, id));
}

export async function deleteChirps() {
  await db.delete(chirps);
}