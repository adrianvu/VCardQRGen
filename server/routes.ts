import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVCardSchema, updateVCardSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

function generateVCardContent(vcard: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  jobTitle?: string;
}): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${vcard.lastName};${vcard.firstName};;;`,
    `FN:${vcard.firstName} ${vcard.lastName}`,
    `EMAIL:${vcard.email}`,
    `TEL;TYPE=CELL:${vcard.phone}`,
  ];

  if (vcard.company) {
    lines.push(`ORG:${vcard.company}`);
  }

  if (vcard.jobTitle) {
    lines.push(`TITLE:${vcard.jobTitle}`);
  }

  lines.push("END:VCARD");

  return lines.join("\r\n");
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/vcards", async (req, res) => {
    try {
      const result = insertVCardSchema.safeParse(req.body);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ 
          message: validationError.message 
        });
      }

      const vcard = await storage.createVCard(result.data);
      return res.status(201).json(vcard);
    } catch (error) {
      console.error("Error creating VCard:", error);
      return res.status(500).json({ 
        message: "Failed to create VCard" 
      });
    }
  });

  app.get("/api/vcards/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;
      const vcard = await storage.getVCardByShortCode(shortCode);
      
      if (!vcard) {
        return res.status(404).json({ 
          message: "VCard not found" 
        });
      }

      return res.json(vcard);
    } catch (error) {
      console.error("Error fetching VCard:", error);
      return res.status(500).json({ 
        message: "Failed to fetch VCard" 
      });
    }
  });

  app.get("/api/vcards/:shortCode/download", async (req, res) => {
    try {
      const { shortCode } = req.params;
      const vcard = await storage.getVCardByShortCode(shortCode);
      
      if (!vcard) {
        return res.status(404).json({ 
          message: "VCard not found" 
        });
      }

      const vcardContent = generateVCardContent({
        firstName: vcard.firstName,
        lastName: vcard.lastName,
        email: vcard.email,
        phone: vcard.phone,
        company: vcard.company || undefined,
        jobTitle: vcard.jobTitle || undefined,
      });
      const filename = `${vcard.firstName}_${vcard.lastName}.vcf`;

      res.setHeader("Content-Type", "text/vcard");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.send(vcardContent);
    } catch (error) {
      console.error("Error downloading VCard:", error);
      return res.status(500).json({ 
        message: "Failed to download VCard" 
      });
    }
  });

  app.put("/api/vcards/:shortCode", async (req, res) => {
    try {
      const { shortCode } = req.params;
      const { password, ...cardData } = req.body;
      
      if (!password) {
        return res.status(400).json({ 
          message: "Password is required to edit this VCard" 
        });
      }

      const result = updateVCardSchema.safeParse(cardData);
      
      if (!result.success) {
        const validationError = fromZodError(result.error);
        return res.status(400).json({ 
          message: validationError.message 
        });
      }

      const existingVCard = await storage.getVCardByShortCode(shortCode);
      if (!existingVCard) {
        return res.status(404).json({ 
          message: "VCard not found" 
        });
      }

      const vcard = await storage.updateVCard(shortCode, result.data, password);
      if (!vcard) {
        return res.status(401).json({ 
          message: "Invalid password" 
        });
      }
      return res.json(vcard);
    } catch (error) {
      console.error("Error updating VCard:", error);
      return res.status(500).json({ 
        message: "Failed to update VCard" 
      });
    }
  });

  return httpServer;
}
