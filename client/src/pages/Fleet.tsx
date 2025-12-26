import { useDrones, useCreateDrone } from "@/hooks/use-drones";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDroneSchema } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";
import { Battery, Signal, Wifi, Plus } from "lucide-react";

type DroneForm = z.infer<typeof insertDroneSchema>;

export default function Fleet() {
  const { data: drones, isLoading } = useDrones();
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Fleet Management</h2>
          <p className="text-muted-foreground mt-1">Monitor and manage your drone inventory.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Add Drone
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Drone</DialogTitle>
            </DialogHeader>
            <CreateDroneForm onSuccess={() => setIsOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <div key={i} className="h-64 bg-card/50 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {drones?.map((drone) => (
            <DroneCard key={drone.id} drone={drone} />
          ))}
        </div>
      )}
    </div>
  );
}

function DroneCard({ drone }: { drone: any }) {
  return (
    <Card className="overflow-hidden border-border/50 bg-card/40 group hover:border-primary/40 transition-all duration-300">
      <div className="h-32 bg-secondary/50 relative overflow-hidden">
        {drone.imageUrl ? (
          <>
            {/* Descriptive comment for dynamic image from drone data */}
            <img src={drone.imageUrl} alt={drone.model} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            {/* Descriptive comment for Unsplash fallback image */}
            {/* modern drone flying tech dark background */}
            <img 
              src="https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&auto=format&fit=crop" 
              alt="Drone placeholder" 
              className="w-full h-full object-cover opacity-50 mix-blend-overlay"
            />
          </div>
        )}
        <div className="absolute top-4 right-4">
          <StatusBadge status={drone.status} />
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg">{drone.model}</h3>
            <p className="text-xs text-muted-foreground font-mono">{drone.serialNumber}</p>
          </div>
          <div className="flex items-center gap-1 text-emerald-400">
            <Wifi className="w-4 h-4" />
            <span className="text-xs font-mono">LINK OK</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-t border-border/50">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <Battery className="w-3 h-3" /> Battery
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${drone.battery < 20 ? 'bg-destructive' : 'bg-emerald-500'}`} 
                  style={{ width: `${drone.battery}%` }} 
                />
              </div>
              <span className="text-sm font-mono font-medium">{drone.battery}%</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <Signal className="w-3 h-3" /> Hours
            </div>
            <p className="font-mono text-sm font-medium">{drone.flightHours}h</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
           <Button variant="outline" size="sm" className="w-full text-xs">View Diagnostics</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateDroneForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useCreateDrone();
  const form = useForm<DroneForm>({
    resolver: zodResolver(insertDroneSchema),
    defaultValues: {
      model: "",
      serialNumber: "",
      battery: 100,
      status: "idle"
    }
  });

  const onSubmit = (data: DroneForm) => {
    mutate(data, {
      onSuccess: () => {
        form.reset();
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label htmlFor="model">Model Name</Label>
        <Input id="model" {...form.register("model")} placeholder="e.g. DJI Matrice 300" />
        {form.formState.errors.model && <p className="text-destructive text-xs">{form.formState.errors.model.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="serial">Serial Number</Label>
        <Input id="serial" {...form.register("serialNumber")} placeholder="SN-2024-..." />
        {form.formState.errors.serialNumber && <p className="text-destructive text-xs">{form.formState.errors.serialNumber.message}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Registering..." : "Register Drone"}
      </Button>
    </form>
  );
}
