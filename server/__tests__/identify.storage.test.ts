import { beforeAll, afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetContacts, startTestDb, stopTestDb } from "./testDb";

describe("identity reconciliation (storage)", () => {
  let storage: import("../storage").DatabaseStorage;
  let db: typeof import("../db").db;
  let contacts: typeof import("@shared/schema").contacts;

  beforeAll(async () => {
    await startTestDb();

    // IMPORTANT: db.ts reads DATABASE_URL at import time
    ({ storage } = await import("../storage"));
    ({ db } = await import("../db"));
    ({ contacts } = await import("@shared/schema"));
  });

  afterAll(async () => {
    // close pool created by db.ts (so container can stop cleanly)
    const { pool } = await import("../db");
    await pool.end();

    await stopTestDb();
  });

  beforeEach(async () => {
    await resetContacts();
  });

  it("creates a primary contact when no match exists", async () => {
    const result = await storage.identifyContact({
      email: "lorraine@hillvalley.edu",
      phoneNumber: "123456",
    });

    expect(result.contact.primaryContactId).toBeTypeOf("number");
    expect(result.contact.emails).toEqual(["lorraine@hillvalley.edu"]);
    expect(result.contact.phoneNumbers).toEqual(["123456"]);
    expect(result.contact.secondaryContactIds).toEqual([]);

    const rows = await db.select().from(contacts);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.linkPrecedence).toBe("primary");
    expect(rows[0]?.linkedId).toBeNull();
  });

  it("creates a secondary when matched by phone/email but new info is provided", async () => {
    await storage.identifyContact({
      email: "lorraine@hillvalley.edu",
      phoneNumber: "123456",
    });

    const result = await storage.identifyContact({
      email: "mcfly@hillvalley.edu",
      phoneNumber: "123456",
    });

    expect(result.contact.primaryContactId).toBe(1);
    expect(result.contact.emails).toEqual([
      "lorraine@hillvalley.edu",
      "mcfly@hillvalley.edu",
    ]);
    expect(result.contact.phoneNumbers).toEqual(["123456"]);
    expect(result.contact.secondaryContactIds).toEqual([2]);

    const rows = await db.select().from(contacts);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.id === 2)?.linkPrecedence).toBe("secondary");
    expect(rows.find((r) => r.id === 2)?.linkedId).toBe(1);
  });

  it("does not create a new row when request contains no new info", async () => {
    await storage.identifyContact({
      email: "lorraine@hillvalley.edu",
      phoneNumber: "123456",
    });

    const result = await storage.identifyContact({
      email: "lorraine@hillvalley.edu",
      phoneNumber: "123456",
    });

    expect(result.contact.primaryContactId).toBe(1);
    expect(result.contact.secondaryContactIds).toEqual([]);

    const rows = await db.select().from(contacts);
    expect(rows).toHaveLength(1);
  });

  it("merges two primaries into the oldest primary when bridged by an incoming request", async () => {
    // primary #1
    await storage.identifyContact({
      email: "george@hillvalley.edu",
      phoneNumber: "919191",
    });

    // primary #2
    await storage.identifyContact({
      email: "biffsucks@hillvalley.edu",
      phoneNumber: "717171",
    });

    // bridge: george's email + biff's phone
    const result = await storage.identifyContact({
      email: "george@hillvalley.edu",
      phoneNumber: "717171",
    });

    expect(result.contact.primaryContactId).toBe(1);
    expect(result.contact.emails).toEqual([
      "george@hillvalley.edu",
      "biffsucks@hillvalley.edu",
    ]);
    expect(result.contact.phoneNumbers).toEqual(["919191", "717171"]);
    expect(result.contact.secondaryContactIds).toContain(2);

    const rows = await db.select().from(contacts);
    const primary = rows.find((r) => r.id === 1);
    const merged = rows.find((r) => r.id === 2);
    expect(primary?.linkPrecedence).toBe("primary");
    expect(merged?.linkPrecedence).toBe("secondary");
    expect(merged?.linkedId).toBe(1);
  });

  it("supports requests with only email or only phoneNumber", async () => {
    const r1 = await storage.identifyContact({ email: "solo@email.com" });
    expect(r1.contact.emails).toEqual(["solo@email.com"]);
    expect(r1.contact.phoneNumbers).toEqual([]);

    const r2 = await storage.identifyContact({ phoneNumber: "999" });
    expect(r2.contact.phoneNumbers).toEqual(["999"]);
  });
});

