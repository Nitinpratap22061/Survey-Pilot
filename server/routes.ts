import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === DRONES ===
  app.get(api.drones.list.path, async (req, res) => {
    const drones = await storage.getDrones();
    res.json(drones);
  });

  app.get(api.drones.get.path, async (req, res) => {
    const drone = await storage.getDrone(Number(req.params.id));
    if (!drone) return res.status(404).json({ message: "Drone not found" });
    res.json(drone);
  });

  app.post(api.drones.create.path, async (req, res) => {
    try {
      const input = api.drones.create.input.parse(req.body);
      const drone = await storage.createDrone(input);
      res.status(201).json(drone);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.drones.update.path, async (req, res) => {
    try {
      const input = api.drones.update.input.parse(req.body);
      const drone = await storage.updateDrone(Number(req.params.id), input);
      res.json(drone);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update drone" });
    }
  });

  // === SITES ===
  app.get(api.sites.list.path, async (req, res) => {
    const sites = await storage.getSites();
    res.json(sites);
  });

  app.post(api.sites.create.path, async (req, res) => {
    try {
      const input = api.sites.create.input.parse(req.body);
      const site = await storage.createSite(input);
      res.status(201).json(site);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.sites.get.path, async (req, res) => {
    const site = await storage.getSite(Number(req.params.id));
    if (!site) return res.status(404).json({ message: "Site not found" });
    res.json(site);
  });

  // === MISSIONS ===
  app.get(api.missions.list.path, async (req, res) => {
    const missions = await storage.getMissions();
    res.json(missions);
  });

  app.post(api.missions.create.path, async (req, res) => {
    try {
      const input = api.missions.create.input.parse(req.body);
      const mission = await storage.createMission(input);
      res.status(201).json(mission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.missions.get.path, async (req, res) => {
    const mission = await storage.getMission(Number(req.params.id));
    if (!mission) return res.status(404).json({ message: "Mission not found" });
    res.json(mission);
  });

  app.patch(api.missions.updateStatus.path, async (req, res) => {
    try {
      const { status } = api.missions.updateStatus.input.parse(req.body);
      const mission = await storage.updateMission(Number(req.params.id), { status });
      
      // If mission started, update active drone status
      if (status === 'in_progress' && mission.droneId) {
        await storage.updateDrone(mission.droneId, { status: 'in_mission' });
      }
      // If mission ended, update active drone status
      if ((status === 'completed' || status === 'aborted') && mission.droneId) {
        await storage.updateDrone(mission.droneId, { status: 'returning' });
      }

      res.json(mission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update mission status" });
    }
  });

  // === STATS ===
  app.get(api.stats.get.path, async (req, res) => {
    const missions = await storage.getMissions();
    const drones = await storage.getDrones();
    
    const stats = {
      totalMissions: missions.length,
      activeDrones: drones.filter(d => d.status === 'in_mission').length,
      totalFlightHours: drones.reduce((acc, d) => acc + (d.flightHours || 0), 0),
      completedSurveys: missions.filter(m => m.status === 'completed').length,
    };
    
    res.json(stats);
  });

  // === SIMULATION ENGINE (Run every 5s) ===
  setInterval(async () => {
    const missions = await storage.getMissions();
    const activeMissions = missions.filter(m => m.status === 'in_progress');

    for (const mission of activeMissions) {
      if (!mission.droneId || !mission.waypoints) continue;
      
      // Simulate progress
      const newProgress = Math.min((mission.progress || 0) + 5, 100);
      
      // Simulate battery drain
      const drone = await storage.getDrone(mission.droneId);
      if (drone) {
        const newBattery = Math.max((drone.battery || 100) - 1, 0);
        
        // Simple waypoint simulation (just jumping to next waypoint based on progress)
        const waypoints = mission.waypoints as any[];
        const waypointIndex = Math.floor((newProgress / 100) * (waypoints.length - 1));
        const currentWaypoint = waypoints[waypointIndex];

        await storage.updateDrone(drone.id, { 
          battery: newBattery,
          lat: currentWaypoint?.lat || drone.lat,
          lng: currentWaypoint?.lng || drone.lng
        });
      }

      await storage.updateMission(mission.id, { progress: newProgress });

      if (newProgress >= 100) {
        await storage.updateMission(mission.id, { status: 'completed' });
        if (mission.droneId) {
          await storage.updateDrone(mission.droneId, { status: 'returning' });
        }
      }
    }
  }, 5000);

  // === SEED DATA ===
  const existingDrones = await storage.getDrones();
  if (existingDrones.length === 0) {
    console.log("Seeding database...");
    
    // Create Drones
    const d1 = await storage.createDrone({ serialNumber: "DJI-M300-001", model: "Matrice 300 RTK", status: "idle", battery: 100, lat: 37.7749, lng: -122.4194 });
    const d2 = await storage.createDrone({ serialNumber: "DJI-Mavic-002", model: "Mavic 3 Enterprise", status: "idle", battery: 85, lat: 37.7749, lng: -122.4194 });
    const d3 = await storage.createDrone({ serialNumber: "Wingtra-003", model: "WingtraOne", status: "maintenance", battery: 0, lat: 37.7749, lng: -122.4194 });

    // Create Sites
    const s1 = await storage.createSite({ 
      name: "Construction Site A", 
      address: "123 Market St, SF", 
      lat: 37.7749, 
      lng: -122.4194, 
      perimeter: [{lat: 37.775, lng: -122.42}, {lat: 37.776, lng: -122.42}, {lat: 37.776, lng: -122.41}, {lat: 37.775, lng: -122.41}] 
    });

    // Create Mission
    await storage.createMission({
      name: "Daily Inspection",
      siteId: s1.id,
      droneId: d1.id,
      status: "planned",
      waypoints: [{lat: 37.775, lng: -122.42, alt: 50}, {lat: 37.776, lng: -122.42, alt: 50}],
      altitude: 50,
      speed: 10
    });
  }

  return httpServer;
}
