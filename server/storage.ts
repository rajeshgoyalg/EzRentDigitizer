import { users, type User, type InsertUser, RentAgreement, rentAgreements, InsertRentAgreement, RentAgreementData, FieldConfidence } from "@shared/schema";
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './db';
import { eq, desc } from 'drizzle-orm';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory in the server folder
const uploadsDir = path.join(__dirname, '..', 'uploads');

// Ensure uploads directory exists
(async () => {
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
  } catch (error) {
    console.error('Failed to create uploads directory:', error);
  }
})();

// modify the interface with any CRUD methods
// you might need
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Rent Agreement methods
  createRentAgreement(agreement: InsertRentAgreement): Promise<RentAgreement>;
  getRentAgreement(id: number): Promise<RentAgreement | undefined>;
  getAllRentAgreements(): Promise<RentAgreement[]>;
  getRecentRentAgreements(limit?: number): Promise<RentAgreement[]>;
  updateRentAgreementStatus(id: number, status: string): Promise<RentAgreement | undefined>;
  updateExtractedData(
    id: number, 
    data: Partial<RentAgreementData>,
    confidenceScores?: Record<string, FieldConfidence>,
    textPositions?: Array<{
      pageNum: number;
      rect: { x: number; y: number; width: number; height: number };
      fieldId: string;
    }>,
    suggestions?: Record<string, string[]>
  ): Promise<RentAgreement | undefined>;
  validateRentAgreement(id: number, data: Partial<RentAgreementData>): Promise<RentAgreement | undefined>;
  updateThumbnails(
    id: number,
    thumbnails: Array<{
      pageNum: number;
      path: string;
      width: number;
      height: number;
    }>
  ): Promise<RentAgreement | undefined>;
  saveUploadedFile(file: any): Promise<string>;
  readUploadedFile(filePath: string): Promise<Buffer>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createRentAgreement(agreement: InsertRentAgreement): Promise<RentAgreement> {
    const [newAgreement] = await db
      .insert(rentAgreements)
      .values({
        ...agreement,
        uploadedAt: new Date(),
        status: agreement.status || 'uploaded',
        extractedData: {},
        confidenceScores: {},
        textPositions: [],
        suggestions: {},
        thumbnails: null
      })
      .returning();

    return newAgreement;
  }

  async getRentAgreement(id: number): Promise<RentAgreement | undefined> {
    const [agreement] = await db
      .select()
      .from(rentAgreements)
      .where(eq(rentAgreements.id, id));

    return agreement || undefined;
  }

  async getAllRentAgreements(): Promise<RentAgreement[]> {
    return await db.select().from(rentAgreements);
  }

  async getRecentRentAgreements(limit: number = 6): Promise<RentAgreement[]> {
    return await db
      .select()
      .from(rentAgreements)
      .orderBy(desc(rentAgreements.uploadedAt))
      .limit(limit);
  }

  async updateRentAgreementStatus(id: number, status: string): Promise<RentAgreement | undefined> {
    const [updatedAgreement] = await db
      .update(rentAgreements)
      .set({ status })
      .where(eq(rentAgreements.id, id))
      .returning();

    return updatedAgreement || undefined;
  }

  async updateExtractedData(
    id: number, 
    data: Partial<RentAgreementData>,
    confidenceScores?: Record<string, FieldConfidence>,
    textPositions?: Array<{
      pageNum: number;
      rect: { x: number; y: number; width: number; height: number };
      fieldId: string;
    }>,
    suggestions?: Record<string, string[]>
  ): Promise<RentAgreement | undefined> {
    const updateData: any = {
      extractedData: data,
      status: 'extraction_completed'
    };

    if (confidenceScores) {
      updateData.confidenceScores = confidenceScores;
    }

    if (textPositions) {
      updateData.textPositions = textPositions;
    }

    if (suggestions) {
      updateData.suggestions = suggestions;
    }

    const [updatedAgreement] = await db
      .update(rentAgreements)
      .set(updateData)
      .where(eq(rentAgreements.id, id))
      .returning();

    return updatedAgreement || undefined;
  }

  async validateRentAgreement(id: number, data: Partial<RentAgreementData>): Promise<RentAgreement | undefined> {
    // First get the current agreement to merge the data properly
    const [agreement] = await db
      .select()
      .from(rentAgreements)
      .where(eq(rentAgreements.id, id));

    if (!agreement) return undefined;

    const mergedData = { ...agreement.extractedData, ...data };

    const [updatedAgreement] = await db
      .update(rentAgreements)
      .set({ 
        extractedData: mergedData,
        status: 'completed'
      })
      .where(eq(rentAgreements.id, id))
      .returning();

    return updatedAgreement || undefined;
  }



  async saveUploadedFile(file: any): Promise<string> {
    const uniqueFilename = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, uniqueFilename);

    try {
      await fs.writeFile(filePath, file.buffer);
      return uniqueFilename; // Return just the filename, not the full path
    } catch (error) {
      console.error('Error saving file:', error);
      throw new Error('Failed to save uploaded file');
    }
  }

  async readUploadedFile(filePath: string): Promise<Buffer> {
    try {
      const fullPath = path.join(uploadsDir, filePath);
      return await fs.readFile(fullPath);
    } catch (error) {
      console.error('Error reading file:', error);
      throw new Error('Failed to read uploaded file');
    }
  }
}

// We're keeping the MemStorage implementation for reference
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private rentAgreements: Map<number, RentAgreement>;
  private currentUserId: number;
  private currentAgreementId: number;

  constructor() {
    this.users = new Map();
    this.rentAgreements = new Map();
    this.currentUserId = 1;
    this.currentAgreementId = 1;

    // Add some initial test data
    this.createUser({ username: 'admin', password: 'password' });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createRentAgreement(agreement: InsertRentAgreement): Promise<RentAgreement> {
    const id = this.currentAgreementId++;
    const newAgreement: RentAgreement = {
      ...agreement,
      id,
      uploadedAt: new Date(),
      status: agreement.status || 'uploaded',
      extractedData: {},
      confidenceScores: {},
      textPositions: [],
      suggestions: {},
      thumbnails: null
    };

    this.rentAgreements.set(id, newAgreement);
    return newAgreement;
  }

  async getRentAgreement(id: number): Promise<RentAgreement | undefined> {
    return this.rentAgreements.get(id);
  }

  async getAllRentAgreements(): Promise<RentAgreement[]> {
    return Array.from(this.rentAgreements.values());
  }

  async getRecentRentAgreements(limit: number = 6): Promise<RentAgreement[]> {
    const agreements = Array.from(this.rentAgreements.values());
    agreements.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    return agreements.slice(0, limit);
  }

  async updateRentAgreementStatus(id: number, status: string): Promise<RentAgreement | undefined> {
    const agreement = this.rentAgreements.get(id);
    if (!agreement) return undefined;

    const updatedAgreement = { ...agreement, status };
    this.rentAgreements.set(id, updatedAgreement);
    return updatedAgreement;
  }

  async updateExtractedData(
    id: number, 
    data: Partial<RentAgreementData>,
    confidenceScores?: Record<string, FieldConfidence>,
    textPositions?: Array<{
      pageNum: number;
      rect: { x: number; y: number; width: number; height: number };
      fieldId: string;
    }>,
    suggestions?: Record<string, string[]>
  ): Promise<RentAgreement | undefined> {
    const agreement = this.rentAgreements.get(id);
    if (!agreement) return undefined;

    const updatedAgreement = { 
      ...agreement, 
      extractedData: data,
      status: 'extraction_completed',
    };

    if (confidenceScores) {
      updatedAgreement.confidenceScores = confidenceScores;
    }

    if (textPositions) {
      updatedAgreement.textPositions = textPositions;
    }

    if (suggestions) {
      updatedAgreement.suggestions = suggestions;
    }

    this.rentAgreements.set(id, updatedAgreement);
    return updatedAgreement;
  }

  async validateRentAgreement(id: number, data: Partial<RentAgreementData>): Promise<RentAgreement | undefined> {
    const agreement = this.rentAgreements.get(id);
    if (!agreement) return undefined;

    const updatedAgreement = { 
      ...agreement, 
      extractedData: { ...agreement.extractedData, ...data },
      status: 'completed',
    };

    this.rentAgreements.set(id, updatedAgreement);
    return updatedAgreement;
  }

  async updateThumbnails(
    id: number,
    thumbnails: Array<{
      pageNum: number;
      path: string;
      width: number;
      height: number;
    }>
  ): Promise<RentAgreement | undefined> {
    const agreement = this.rentAgreements.get(id);
    if (!agreement) return undefined;

    const updatedAgreement = { 
      ...agreement, 
      thumbnails
    };

    this.rentAgreements.set(id, updatedAgreement);
    return updatedAgreement;
  }

  async saveUploadedFile(file: any): Promise<string> {
    const uniqueFilename = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(uploadsDir, uniqueFilename);

    try {
      await fs.writeFile(filePath, file.buffer);
      return uniqueFilename; // Return just the filename, not the full path
    } catch (error) {
      console.error('Error saving file:', error);
      throw new Error('Failed to save uploaded file');
    }
  }

  async readUploadedFile(filePath: string): Promise<Buffer> {
    try {
      const fullPath = path.join(uploadsDir, filePath);
      return await fs.readFile(fullPath);
    } catch (error) {
      console.error('Error reading file:', error);
      throw new Error('Failed to read uploaded file');
    }
  }
}

// Switch from MemStorage to DatabaseStorage
export const storage = new DatabaseStorage();