import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Define confidence level types
export type ConfidenceLevel = 'high' | 'medium' | 'low';

// Define field confidence structure
export interface FieldConfidence {
  level: ConfidenceLevel;
  score: number;
}

// Define the structure of extracted data from rent agreements
export interface RentAgreementData {
  // Party Details
  ownerName: string;
  ownerContact: string;
  ownerAddress: string;
  tenantName: string;
  tenantContact: string;
  tenantAddress: string;
  tenantGuardianName: string;
  
  // Property Details
  propertyAddress: string;
  propertyDescription?: string;
  
  // Financials
  monthlyRent: string;
  securityDeposit: string;
  advanceRent: string;
  maintenanceCharges?: string;
  stampDutyAmount: string;
  
  // Key Dates
  agreementDate: string;
  tenancyStartDate: string;
  tenancyEndDate: string;
  rentDueDate?: string;
  
  // Stamp Paper Details
  certificateNo: string;
  stampPurchasedBy: string;
  stampIssueDate: string;
  stampDenomination: string;
  documentDescription: string;
  
  // Witness Info
  witness1?: string;
  witness2?: string;
  
  // Signatures
  firstPartySignature?: string;
  secondPartySignature?: string;
}

// Define the table for rent agreements
export const rentAgreements = pgTable("rent_agreements", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  // New field to store the image preview path
  imagePreviewPath: text("image_preview_path"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  status: text("status").notNull().default("uploaded"), // uploaded, processing, extraction_completed, validating, completed
  extractedData: jsonb("extracted_data").$type<Partial<RentAgreementData>>(),
  confidenceScores: jsonb("confidence_scores").$type<Record<string, FieldConfidence>>(),
  textPositions: jsonb("text_positions").$type<Array<{
    pageNum: number;
    rect: { x: number; y: number; width: number; height: number };
    fieldId: string;
  }>>(),
  suggestions: jsonb("suggestions").$type<Record<string, string[]>>()
});

// Create insert schema for rent agreements
export const insertRentAgreementSchema = createInsertSchema(rentAgreements).pick({
  fileName: true,
  filePath: true,
  imagePreviewPath: true,
  status: true,
});

// Create validation schema for the extracted data
export const rentAgreementDataSchema = z.object({
  // Party Details
  ownerName: z.string().optional(),
  ownerContact: z.string().optional(),
  ownerAddress: z.string().optional(),
  tenantName: z.string().optional(),
  tenantContact: z.string().optional(),
  tenantAddress: z.string().optional(),
  tenantGuardianName: z.string().optional(),
  
  // Property Details
  propertyAddress: z.string().optional(),
  propertyDescription: z.string().optional(),
  
  // Financials
  monthlyRent: z.string().optional(),
  securityDeposit: z.string().optional(),
  advanceRent: z.string().optional(),
  maintenanceCharges: z.string().optional(),
  stampDutyAmount: z.string().optional(),
  
  // Key Dates
  agreementDate: z.string().optional(),
  tenancyStartDate: z.string().optional(),
  tenancyEndDate: z.string().optional(),
  rentDueDate: z.string().optional(),
  
  // Stamp Paper Details
  certificateNo: z.string().optional(),
  stampPurchasedBy: z.string().optional(),
  stampIssueDate: z.string().optional(),
  stampDenomination: z.string().optional(),
  documentDescription: z.string().optional(),
  
  // Witness Info
  witness1: z.string().optional(),
  witness2: z.string().optional(),
  
  // Signatures
  firstPartySignature: z.string().optional(),
  secondPartySignature: z.string().optional(),
});

// Export types
export type InsertRentAgreement = z.infer<typeof insertRentAgreementSchema>;
export type RentAgreement = typeof rentAgreements.$inferSelect;
export type ValidateRentAgreementData = z.infer<typeof rentAgreementDataSchema>;

// Define the users table from the existing schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
