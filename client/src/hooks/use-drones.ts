import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertDrone } from "@shared/routes";

export function useDrones() {
  return useQuery({
    queryKey: [api.drones.list.path],
    queryFn: async () => {
      const res = await fetch(api.drones.list.path);
      if (!res.ok) throw new Error("Failed to fetch drones");
      return api.drones.list.responses[200].parse(await res.json());
    },
  });
}

export function useDrone(id: number) {
  return useQuery({
    queryKey: [api.drones.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.drones.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch drone");
      return api.drones.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateDrone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDrone) => {
      const res = await fetch(api.drones.create.path, {
        method: api.drones.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create drone");
      }
      return api.drones.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drones.list.path] });
    },
  });
}

export function useUpdateDrone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertDrone>) => {
      const url = buildUrl(api.drones.update.path, { id });
      const res = await fetch(url, {
        method: api.drones.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update drone");
      return api.drones.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drones.list.path] });
    },
  });
}
