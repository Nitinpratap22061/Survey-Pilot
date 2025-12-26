import { useCreateMission } from "@/hooks/use-missions";
import { useSites, useCreateSite } from "@/hooks/use-sites";
import { useDrones } from "@/hooks/use-drones";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMissionSchema, insertSiteSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MapVisualizer } from "@/components/MapVisualizer";
import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogHeader } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

// Types
type MissionForm = z.infer<typeof insertMissionSchema>;
type SiteForm = z.infer<typeof insertSiteSchema>;

// Mock waypoints generator (creates a zig-zag pattern)
const generateWaypoints = () => {
  return Array.from({ length: 6 }, (_, i) => ({
    lat: 34.05 + (Math.random() * 0.01),
    lng: -118.25 + (Math.random() * 0.01),
    alt: 50
  }));
};

export default function CreateMission() {
  const [, setLocation] = useLocation();
  const { mutate: createMission, isPending } = useCreateMission();
  const { data: sites } = useSites();
  const { data: drones } = useDrones();
  
  // Local state for visualization
  const [generatedWaypoints, setGeneratedWaypoints] = useState<{lat: number, lng: number, alt: number}[]>([]);

  const form = useForm<MissionForm>({
    resolver: zodResolver(insertMissionSchema),
    defaultValues: {
      name: "",
      altitude: 50,
      speed: 10,
      status: "planned",
      waypoints: []
    }
  });

  const handleGeneratePath = () => {
    const points = generateWaypoints();
    setGeneratedWaypoints(points);
    form.setValue("waypoints", points);
  };

  const onSubmit = (data: MissionForm) => {
    createMission(data, {
      onSuccess: () => setLocation("/missions")
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Plan Mission</h2>
        <p className="text-muted-foreground mt-1">Configure flight path and parameters.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-border/50 bg-card/40 h-fit">
          <CardHeader>
            <CardTitle>Mission Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label>Mission Name</Label>
                <Input {...form.register("name")} placeholder="e.g. Sector 7 Survey" />
                {form.formState.errors.name && <p className="text-destructive text-xs">{form.formState.errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Site Location</Label>
                <div className="flex gap-2">
                  <Select onValueChange={(val) => form.setValue("siteId", parseInt(val))}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select Site" />
                    </SelectTrigger>
                    <SelectContent>
                      {sites?.map(site => (
                        <SelectItem key={site.id} value={site.id.toString()}>{site.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <CreateSiteDialog />
                </div>
                {form.formState.errors.siteId && <p className="text-destructive text-xs">{form.formState.errors.siteId.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Drone Assignment</Label>
                <Select onValueChange={(val) => form.setValue("droneId", parseInt(val))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Drone (Optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {drones?.filter(d => d.status === 'idle').map(drone => (
                      <SelectItem key={drone.id} value={drone.id.toString()}>{drone.model} ({drone.battery}%)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Altitude (m)</Label>
                  <Input type="number" {...form.register("altitude", { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label>Speed (m/s)</Label>
                  <Input type="number" {...form.register("speed", { valueAsNumber: true })} />
                </div>
              </div>

              <Separator />
              
              <div className="space-y-2">
                 <div className="flex justify-between items-center">
                    <Label>Flight Path</Label>
                    <Button type="button" variant="outline" size="sm" onClick={handleGeneratePath}>
                      Generate Path
                    </Button>
                 </div>
                 <p className="text-xs text-muted-foreground">
                   {generatedWaypoints.length > 0 ? `${generatedWaypoints.length} waypoints generated` : "No path configured"}
                 </p>
                 {form.formState.errors.waypoints && <p className="text-destructive text-xs">Waypoints are required</p>}
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isPending || generatedWaypoints.length === 0}>
                {isPending ? "Creating..." : "Create Mission Plan"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/40 overflow-hidden flex flex-col h-[600px] lg:h-auto">
           <div className="flex-1 relative min-h-[400px]">
             {generatedWaypoints.length > 0 ? (
               <MapVisualizer waypoints={generatedWaypoints} className="h-full rounded-none border-0" />
             ) : (
               <div className="absolute inset-0 flex items-center justify-center bg-secondary/20">
                 <p className="text-muted-foreground text-sm">Generate a path to visualize</p>
               </div>
             )}
           </div>
        </Card>
      </div>
    </div>
  );
}

function CreateSiteDialog() {
  const { mutate, isPending } = useCreateSite();
  const [open, setOpen] = useState(false);
  const form = useForm<SiteForm>({
    resolver: zodResolver(insertSiteSchema),
    defaultValues: {
      name: "",
      address: "",
      lat: 0,
      lng: 0,
      perimeter: []
    }
  });

  const onSubmit = (data: SiteForm) => {
    // Mock lat/lng for now
    data.lat = 34.05;
    data.lng = -118.25;
    mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon"><Plus className="w-4 h-4" /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Site</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Site Name</Label>
            <Input {...form.register("name")} placeholder="Site Name" />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input {...form.register("address")} placeholder="123 Survey Ln" />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Adding..." : "Add Site"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
