import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import express from "express";
import { createServer } from "http";
import request from "supertest";
import { resetContacts, startTestDb, stopTestDb } from "./testDb";

describe("identity reconciliation (API)", () => {
  let app: express.Express;
  let server: import("http").Server;

  beforeAll(async () => {
    await startTestDb();

    // Import after DATABASE_URL is set
    const { registerRoutes } = await import("../routes");

    app = express();
    app.use(express.json());
    server = createServer(app);

    await registerRoutes(server, app);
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

  it("returns 400 when neither email nor phoneNumber is provided", async () => {
    const res = await request(app).post("/identify").send({});
    expect(res.status).toBe(400);
    expect(res.body?.message).toBeTruthy();
  });

  it("supports both /identify and /api/identify and returns the same shape", async () => {
    const payload = { email: "lorraine@hillvalley.edu", phoneNumber: "123456" };

    const r1 = await request(app).post("/identify").send(payload);
    expect(r1.status).toBe(200);
    expect(r1.body?.contact?.primaryContactId).toBe(1);

    const r2 = await request(app).post("/api/identify").send(payload);
    expect(r2.status).toBe(200);
    expect(r2.body?.contact?.primaryContactId).toBe(1);
    expect(r2.body?.contact?.emails).toEqual(["lorraine@hillvalley.edu"]);
  });
});

