import { pgTable, text, serial, integer, boolean, timestamp, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENUMS ===
export const droneStatusEnum = ["idle", "in_mission", "returning", "offline", "charging"] as const;
export const missionStatusEnum = ["planned", "in_progress", "paused", "completed", "aborted"] as const;

// === TABLE DEFINITIONS ===

export const drones = pgTable("drones", {
  id: serial("id").primaryKey(),
  serialNumber: text("serial_number").notNull().unique(),
  model: text("model").notNull(),
  status: text("status", { enum: droneStatusEnum }).default("idle").notNull(),
  battery: integer("battery").default(100).notNull(),
  lat: doublePrecision("lat").default(0),
  lng: doublePrecision("lng").default(0),
  flightHours: integer("flight_hours").default(0),
  imageUrl: text("image_url"),
});

export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  perimeter: jsonb("perimeter").$type<{lat: number, lng: number}[]>(), // Array of points
});

export const missions = pgTable("missions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  siteId: integer("site_id").references(() => sites.id).notNull(),
  droneId: integer("drone_id").references(() => drones.id),
  status: text("status", { enum: missionStatusEnum }).default("planned").notNull(),
  progress: integer("progress").default(0), // 0-100
  waypoints: jsonb("waypoints").$type<{lat: number, lng: number, alt: number}[]>().notNull(),
  altitude: integer("altitude").default(50),
  speed: integer("speed").default(10),
  scheduledAt: timestamp("scheduled_at").defaultNow(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

// === RELATIONS ===
export const missionsRelations = relations(missions, ({ one }) => ({
  site: one(sites, {
    fields: [missions.siteId],
    references: [sites.id],
  }),
  drone: one(drones, {
    fields: [missions.droneId],
    references: [drones.id],
  }),
}));

export const dronesRelations = relations(drones, ({ many }) => ({
  missions: many(missions),
}));

export const sitesRelations = relations(sites, ({ many }) => ({
  missions: many(missions),
}));

// === SCHEMAS ===
export const insertDroneSchema = createInsertSchema(drones).omit({ id: true, flightHours: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true });
export const insertMissionSchema = createInsertSchema(missions).omit({ id: true, progress: true, startedAt: true, completedAt: true });

// === TYPES ===
export type Drone = typeof drones.$inferSelect;
export type InsertDrone = z.infer<typeof insertDroneSchema>;

export type Site = typeof sites.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;

export type Mission = typeof missions.$inferSelect;
export type InsertMission = z.infer<typeof insertMissionSchema>;

// API Types
export type MissionWithDetails = Mission & { site?: Site; drone?: Drone };
