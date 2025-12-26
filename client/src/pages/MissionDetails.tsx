import { useMission, useUpdateMissionStatus } from "@/hooks/use-missions";
import { useRoute } from "wouter";
import { MapVisualizer } from "@/components/MapVisualizer";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Play, Pause, Square, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function MissionDetails() {
  const [match, params] = useRoute("/missions/:id");
  const id = parseInt(params?.id || "0");
  const { data: mission, isLoading } = useMission(id);
  const { mutate: updateStatus, isPending } = useUpdateMissionStatus();
  const { toast } = useToast();

  if (isLoading) return <div className="flex h-96 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!mission) return <div className="text-center py-12">Mission not found</div>;

  const handleStatusChange = (status: any) => {
    updateStatus({ id, status }, {
      onSuccess: () => {
        toast({ title: "Status Updated", description: `Mission marked as ${status}` });
      }
    });
  };

  // Mock drone location for simulation based on progress
  const activeWaypointIndex = mission.progress ? Math.floor((mission.progress / 100) * (mission.waypoints.length - 1)) : 0;
  const droneLocation = mission.status === 'in_progress' ? mission.waypoints[activeWaypointIndex] : undefined;

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
             <h2 className="text-3xl font-bold tracking-tight">{mission.name}</h2>
             <StatusBadge status={mission.status as any} />
          </div>
          <p className="text-muted-foreground text-sm font-mono">ID: {mission.id} • SCHEDULED: {format(new Date(mission.scheduledAt || new Date()), 'PPP')}</p>
        </div>
        
        <div className="flex gap-2">
          {mission.status === 'planned' && (
            <Button onClick={() => handleStatusChange('in_progress')} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">
              <Play className="w-4 h-4 mr-2" /> Start Mission
            </Button>
          )}
          {mission.status === 'in_progress' && (
            <>
              <Button onClick={() => handleStatusChange('paused')} disabled={isPending} variant="secondary">
                <Pause className="w-4 h-4 mr-2" /> Pause
              </Button>
              <Button onClick={() => handleStatusChange('completed')} disabled={isPending} variant="outline" className="border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400">
                <Square className="w-4 h-4 mr-2" /> Complete
              </Button>
            </>
          )}
          {(mission.status === 'in_progress' || mission.status === 'paused') && (
            <Button onClick={() => handleStatusChange('aborted')} disabled={isPending} variant="destructive">
              <AlertTriangle className="w-4 h-4 mr-2" /> Abort
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Main Map View */}
        <div className="lg:col-span-2 h-full flex flex-col">
          <Card className="flex-1 border-border/50 bg-card/40 overflow-hidden flex flex-col">
            <div className="flex-1 relative">
              <MapVisualizer 
                waypoints={mission.waypoints} 
                droneLocation={droneLocation} 
                className="h-full rounded-none border-0" 
              />
            </div>
            <div className="p-4 border-t border-border bg-card/80 backdrop-blur">
              <div className="flex justify-between text-sm mb-2">
                <span>Mission Progress</span>
                <span className="font-mono">{mission.progress}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-1000" 
                  style={{ width: `${mission.progress}%` }} 
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-border/50 bg-card/40">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Telemetry</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm">Altitude</span>
                <span className="font-mono font-bold">{mission.altitude}m</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm">Speed</span>
                <span className="font-mono font-bold">{mission.speed}m/s</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm">Waypoints</span>
                <span className="font-mono font-bold">{mission.waypoints.length}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm">Est. Time</span>
                <span className="font-mono font-bold">14m 20s</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/40">
             <CardHeader>
               <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Live Logs</CardTitle>
             </CardHeader>
             <CardContent>
               <div className="space-y-3 font-mono text-xs text-muted-foreground h-48 overflow-y-auto">
                 <p><span className="text-emerald-500">10:42:01</span> System initialized</p>
                 <p><span className="text-emerald-500">10:42:05</span> Waypoints uploaded to drone</p>
                 {mission.status === 'in_progress' && (
                   <>
                     <p><span className="text-emerald-500">10:45:12</span> Takeoff confirmed</p>
                     <p><span className="text-emerald-500">10:45:30</span> Reached altitude {mission.altitude}m</p>
                     <p><span className="text-blue-400">10:46:01</span> Waypoint 1 reached</p>
                   </>
                 )}
               </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
