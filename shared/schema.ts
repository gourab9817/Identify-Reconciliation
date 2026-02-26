import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  phoneNumber: text("phone_number"),
  email: text("email"),
  linkedId: integer("linked_id"),
  linkPrecedence: text("link_precedence").notNull().default('primary'), // 'primary' or 'secondary'
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const insertContactSchema = createInsertSchema(contacts).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  deletedAt: true 
});

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contacts.$inferSelect;

export const identifyRequestSchema = z.object({
  email: z.string().email().optional().nullable(),
  phoneNumber: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : undefined),
}).refine(data => data.email || data.phoneNumber, {
  message: "Either email or phoneNumber must be provided"
});

export type IdentifyRequest = z.infer<typeof identifyRequestSchema>;

export const identifyResponseSchema = z.object({
  contact: z.object({
    primaryContactId: z.number(),
    emails: z.array(z.string()),
    phoneNumbers: z.array(z.string()),
    secondaryContactIds: z.array(z.number()),
  })
});

export type IdentifyResponse = z.infer<typeof identifyResponseSchema>;
