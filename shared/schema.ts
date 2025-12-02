import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const vcards = pgTable("vcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shortCode: text("short_code").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  jobTitle: text("job_title"),
  phone: text("phone").notNull(),
  password: text("password").notNull(),
});

export const insertVCardSchema = createInsertSchema(vcards, {
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required"),
  password: z.string().min(4, "Password must be at least 4 characters"),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
}).omit({ 
  id: true, 
  shortCode: true 
});

export const updateVCardSchema = insertVCardSchema.omit({ password: true });

export type InsertVCard = z.infer<typeof insertVCardSchema>;
export type UpdateVCard = z.infer<typeof updateVCardSchema>;
export type VCard = typeof vcards.$inferSelect;
