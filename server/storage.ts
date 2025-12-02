import { type VCard, type InsertVCard } from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private vcards: Map<string, VCard>;
  private shortCodeIndex: Map<string, string>;

  constructor() {
    this.vcards = new Map();
    this.shortCodeIndex = new Map();
  }

  async createVCard(insertVCard: InsertVCard): Promise<VCard> {
    const id = randomUUID();
    const shortCode = generateShortCode();
    const vcard: VCard = { 
      ...insertVCard, 
      id, 
      shortCode,
      company: insertVCard.company || undefined,
      jobTitle: insertVCard.jobTitle || undefined,
    };
    this.vcards.set(id, vcard);
    this.shortCodeIndex.set(shortCode, id);
    return vcard;
  }

  async getVCardByShortCode(shortCode: string): Promise<VCard | undefined> {
    const id = this.shortCodeIndex.get(shortCode);
    if (!id) return undefined;
    return this.vcards.get(id);
  }
}

export const storage = new MemStorage();
