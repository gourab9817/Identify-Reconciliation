import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const identifyHandler = async (req: any, res: any) => {
    try {
      const input = api.contacts.identify.input.parse(req.body);
      const result = await storage.identifyContact(input);
      res.status(200).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message || "Validation Error",
          field: err.errors[0]?.path.join('.'),
        });
      }
      console.error("Internal Server Error in /api/identify:", err);
      return res.status(500).json({ message: "Internal server error" });
    }
  };

  // PDF expects `/identify`; the app/client uses `/api/identify`. Support both.
  app.post(api.contacts.identify.path, identifyHandler);
  app.post("/identify", identifyHandler);

  return httpServer;
}
