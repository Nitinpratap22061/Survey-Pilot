import { useMissions } from "@/hooks/use-missions";
import { StatusBadge } from "@/components/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Search, MapPin, Calendar, ArrowRight } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export default function Missions() {
  const { data: missions, isLoading } = useMissions();
  const [search, setSearch] = useState("");

  const filteredMissions = missions?.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Missions</h2>
          <p className="text-muted-foreground mt-1">Plan and track your surveillance operations.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              className="pl-9 w-full md:w-64 bg-card/50" 
              placeholder="Search missions..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Link href="/missions/new">
            <Button className="shrink-0">New Mission</Button>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
           [1,2,3].map(i => <div key={i} className="h-24 bg-card/50 rounded-xl animate-pulse" />)
        ) : filteredMissions.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border rounded-xl">
            <p className="text-muted-foreground">No missions found</p>
          </div>
        ) : (
          filteredMissions.map((mission) => (
            <MissionRow key={mission.id} mission={mission} />
          ))
        )}
      </div>
    </div>
  );
}

function MissionRow({ mission }: { mission: any }) {
  return (
    <Card className="group hover:border-primary/40 transition-all duration-200 bg-card/40 border-border/50">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row items-center p-6 gap-6">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-3">
              <h3 className="font-bold text-lg truncate">{mission.name}</h3>
              <StatusBadge status={mission.status} />
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>Site #{mission.siteId}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{format(new Date(mission.scheduledAt || new Date()), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
             {/* Progress Bar for Active Missions */}
             {mission.status === 'in_progress' && (
               <div className="flex-1 md:w-48 space-y-1.5">
                 <div className="flex justify-between text-xs">
                   <span className="text-emerald-400">In Progress</span>
                   <span>{mission.progress}%</span>
                 </div>
                 <div className="h-2 bg-secondary rounded-full overflow-hidden">
                   <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${mission.progress}%` }} />
                 </div>
               </div>
             )}

             <Link href={`/missions/${mission.id}`}>
               <Button variant="ghost" size="icon" className="group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                 <ArrowRight className="w-5 h-5" />
               </Button>
             </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
