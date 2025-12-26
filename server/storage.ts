import { db } from "./db";
import {
  drones, sites, missions,
  type Drone, type InsertDrone,
  type Site, type InsertSite,
  type Mission, type InsertMission
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Drones
  getDrones(): Promise<Drone[]>;
  getDrone(id: number): Promise<Drone | undefined>;
  createDrone(drone: InsertDrone): Promise<Drone>;
  updateDrone(id: number, drone: Partial<InsertDrone>): Promise<Drone>;
  
  // Sites
  getSites(): Promise<Site[]>;
  getSite(id: number): Promise<Site | undefined>;
  createSite(site: InsertSite): Promise<Site>;
  
  // Missions
  getMissions(): Promise<Mission[]>;
  getMission(id: number): Promise<Mission | undefined>;
  createMission(mission: InsertMission): Promise<Mission>;
  updateMission(id: number, mission: Partial<Mission>): Promise<Mission>;
}

export class DatabaseStorage implements IStorage {
  async getDrones(): Promise<Drone[]> {
    return await db.select().from(drones).orderBy(drones.id);
  }

  async getDrone(id: number): Promise<Drone | undefined> {
    const [drone] = await db.select().from(drones).where(eq(drones.id, id));
    return drone;
  }

  async createDrone(insertDrone: InsertDrone): Promise<Drone> {
    const [drone] = await db.insert(drones).values(insertDrone).returning();
    return drone;
  }

  async updateDrone(id: number, updates: Partial<InsertDrone>): Promise<Drone> {
    const [drone] = await db.update(drones).set(updates).where(eq(drones.id, id)).returning();
    return drone;
  }

  async getSites(): Promise<Site[]> {
    return await db.select().from(sites);
  }

  async getSite(id: number): Promise<Site | undefined> {
    const [site] = await db.select().from(sites).where(eq(sites.id, id));
    return site;
  }

  async createSite(insertSite: InsertSite): Promise<Site> {
    const [site] = await db.insert(sites).values(insertSite).returning();
    return site;
  }

  async getMissions(): Promise<Mission[]> {
    return await db.select().from(missions).orderBy(desc(missions.scheduledAt));
  }

  async getMission(id: number): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async createMission(insertMission: InsertMission): Promise<Mission> {
    const [mission] = await db.insert(missions).values(insertMission).returning();
    return mission;
  }

  async updateMission(id: number, updates: Partial<Mission>): Promise<Mission> {
    const [mission] = await db.update(missions).set(updates).where(eq(missions.id, id)).returning();
    return mission;
  }
}

export const storage = new DatabaseStorage();
