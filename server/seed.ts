import { db } from "./db";
import { contacts } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");
  const existing = await db.select().from(contacts).limit(1);
  if (existing.length === 0) {
    console.log("Inserting Doc Brown's first purchase...");
    await db.insert(contacts).values({
      phoneNumber: "123456",
      email: "lorraine@hillvalley.edu",
      linkPrecedence: "primary"
    });
    console.log("Database seeded successfully.");
  } else {
    console.log("Database already seeded.");
  }
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
