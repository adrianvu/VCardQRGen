import { type VCard, type InsertVCard, vcards } from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq } from "drizzle-orm";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

function generateShortCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface IStorage {
  createVCard(vcard: InsertVCard): Promise<VCard>;
  getVCardByShortCode(shortCode: string): Promise<VCard | undefined>;
  updateVCard(shortCode: string, vcard: InsertVCard, password: string): Promise<VCard | undefined>;
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const db = drizzle(pool);

export class DatabaseStorage implements IStorage {
  async createVCard(insertVCard: InsertVCard): Promise<VCard> {
    const shortCode = generateShortCode();
    const [vcard] = await db.insert(vcards).values({
      ...insertVCard,
      shortCode,
      password: insertVCard.password,
    }).returning();
    return vcard;
  }

  async getVCardByShortCode(shortCode: string): Promise<VCard | undefined> {
    const [vcard] = await db.select().from(vcards).where(eq(vcards.shortCode, shortCode));
    return vcard;
  }

  async updateVCard(shortCode: string, updateData: InsertVCard, password: string): Promise<VCard | undefined> {
    const existing = await this.getVCardByShortCode(shortCode);
    if (!existing || existing.password !== password) {
      return undefined;
    }
    const [vcard] = await db.update(vcards)
      .set({
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        email: updateData.email,
        phone: updateData.phone,
        company: updateData.company || null,
        jobTitle: updateData.jobTitle || null,
      })
      .where(eq(vcards.shortCode, shortCode))
      .returning();
    return vcard;
  }
}

export const storage = new DatabaseStorage();
