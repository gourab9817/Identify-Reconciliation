import { db } from "./db";
import { contacts, type Contact, type IdentifyRequest, type IdentifyResponse } from "@shared/schema";
import { eq, or, inArray, asc } from "drizzle-orm";

export interface IStorage {
  identifyContact(req: IdentifyRequest): Promise<IdentifyResponse>;
}

export class DatabaseStorage implements IStorage {
  async identifyContact(req: IdentifyRequest): Promise<IdentifyResponse> {
    const { email, phoneNumber } = req;
    
    const conditions = [];
    if (email) conditions.push(eq(contacts.email, email));
    if (phoneNumber) conditions.push(eq(contacts.phoneNumber, phoneNumber));
    
    // 1. Find directly matching contacts
    const matched = await db.select().from(contacts).where(or(...conditions));
    
    // 2. If no matches, insert as primary
    if (matched.length === 0) {
      const [newContact] = await db.insert(contacts).values({
        email: email || null,
        phoneNumber: phoneNumber || null,
        linkPrecedence: 'primary',
      }).returning();
      
      return this.formatResponse([newContact], newContact);
    }
    
    // 3. We have matches. Find all related contacts (the entire "network").
    const primaryIds = new Set<number>();
    for (const m of matched) {
      if (m.linkPrecedence === 'primary') {
        primaryIds.add(m.id);
      } else if (m.linkedId !== null) {
        primaryIds.add(m.linkedId);
      }
    }
    
    // Wait, if a contact matched but is linked to another primary, we need its linkedId.
    // However, if we just got a secondary contact and it points to a primary, its `linkedId` gives us the primary.
    // If the network is deeper, we might need a recursive query, but the requirements imply
    // depth is at most 1 (all secondaries point directly to a primary).
    // Let's fetch all contacts linked to these primaries
    
    const network = await db.select().from(contacts).where(
      or(
        inArray(contacts.id, Array.from(primaryIds)),
        inArray(contacts.linkedId, Array.from(primaryIds))
      )
    ).orderBy(asc(contacts.createdAt));
    
    // 4. Identify the oldest primary
    const primariesInNetwork = network.filter(c => c.linkPrecedence === "primary");
    const oldestPrimary = (primariesInNetwork.length > 0 ? primariesInNetwork[0] : network[0]);
    
    // 5. Update any other 'primary' contacts (and their secondaries) to be secondary to oldestPrimary
    const idsToUpdate: number[] = [];
    for (const c of network) {
      if (c.id !== oldestPrimary.id && (c.linkPrecedence === 'primary' || c.linkedId !== oldestPrimary.id)) {
        idsToUpdate.push(c.id);
        c.linkPrecedence = 'secondary';
        c.linkedId = oldestPrimary.id;
      }
    }
    
    if (idsToUpdate.length > 0) {
      await db.update(contacts)
        .set({ linkPrecedence: 'secondary', linkedId: oldestPrimary.id, updatedAt: new Date() })
        .where(inArray(contacts.id, idsToUpdate));
    }
    
    // 6. Check if incoming request has new info not present in the network
    const networkEmails = new Set(network.map(c => c.email).filter(Boolean));
    const networkPhones = new Set(network.map(c => c.phoneNumber).filter(Boolean));
    
    let isNewEmail = email && !networkEmails.has(email);
    let isNewPhone = phoneNumber && !networkPhones.has(phoneNumber);
    
    if (isNewEmail || isNewPhone) {
      const [newSecondary] = await db.insert(contacts).values({
        email: email || null,
        phoneNumber: phoneNumber || null,
        linkedId: oldestPrimary.id,
        linkPrecedence: 'secondary',
      }).returning();
      
      network.push(newSecondary);
    }
    
    return this.formatResponse(network, oldestPrimary);
  }
  
  private formatResponse(network: Contact[], primary: Contact): IdentifyResponse {
    const emails = new Set<string>();
    const phones = new Set<string>();
    const secondaryIds = new Set<number>();
    
    // Primary info goes first
    if (primary.email) emails.add(primary.email);
    if (primary.phoneNumber) phones.add(primary.phoneNumber);
    
    // Secondary info
    for (const c of network) {
      if (c.id !== primary.id) secondaryIds.add(c.id);
      if (c.email) emails.add(c.email);
      if (c.phoneNumber) phones.add(c.phoneNumber);
    }
    
    return {
      contact: {
        primaryContactId: primary.id,
        emails: Array.from(emails),
        phoneNumbers: Array.from(phones),
        secondaryContactIds: Array.from(secondaryIds).sort((a, b) => a - b),
      }
    };
  }
}

export const storage = new DatabaseStorage();
