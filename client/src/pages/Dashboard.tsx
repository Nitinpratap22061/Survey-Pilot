import { useStats } from "@/hooks/use-stats";
import { useMissions } from "@/hooks/use-missions";
import { useDrones } from "@/hooks/use-drones";
import { StatusBadge } from "@/components/StatusBadge";
import { BarChart3, Plane, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ title, value, icon: Icon, description, loading }: any) {
  return (
    <Card className="border-border/50 bg-card/40 backdrop-blur-sm hover:border-primary/30 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <>
            <div className="text-2xl font-bold font-display">{value}</div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: missions, isLoading: missionsLoading } = useMissions();
  const { data: drones, isLoading: dronesLoading } = useDrones();

  const recentMissions = missions?.slice(0, 5) || [];
  const activeDrones = drones?.filter(d => d.status === 'in_mission') || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of your fleet operations and survey missions.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/missions/new">
            <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-lg shadow-primary/20">
              New Mission
            </button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Missions"
          value={stats?.totalMissions || 0}
          icon={BarChart3}
          description="All time missions"
          loading={statsLoading}
        />
        <StatCard
          title="Active Drones"
          value={stats?.activeDrones || 0}
          icon={Plane}
          description="Currently in flight"
          loading={statsLoading}
        />
        <StatCard
          title="Flight Hours"
          value={`${stats?.totalFlightHours || 0}h`}
          icon={Clock}
          description="Total fleet uptime"
          loading={statsLoading}
        />
        <StatCard
          title="Completed"
          value={stats?.completedSurveys || 0}
          icon={CheckCircle2}
          description="Successful surveys"
          loading={statsLoading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 border-border/50 bg-card/40">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {missionsLoading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentMissions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No recent missions</div>
            ) : (
              <div className="space-y-4">
                {recentMissions.map((mission) => (
                  <div key={mission.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <MapIcon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{mission.name}</p>
                        <p className="text-xs text-muted-foreground">ID: #{mission.id.toString().padStart(4, '0')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <StatusBadge status={mission.status as any} />
                      <Link href={`/missions/${mission.id}`} className="text-xs text-muted-foreground hover:text-primary underline">
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 border-border/50 bg-card/40">
          <CardHeader>
            <CardTitle>Fleet Status</CardTitle>
          </CardHeader>
          <CardContent>
            {dronesLoading ? (
              <div className="space-y-2">
                {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {drones?.slice(0, 4).map((drone) => (
                  <div key={drone.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${drone.status === 'in_mission' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                      <div>
                        <p className="text-sm font-medium">{drone.model}</p>
                        <p className="text-xs text-muted-foreground">{drone.serialNumber}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs font-mono">{drone.battery}% BAT</span>
                      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${drone.battery < 20 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${drone.battery}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <Link href="/fleet" className="block text-center text-xs text-muted-foreground hover:text-primary mt-4">
                  View full fleet
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" x2="9" y1="3" y2="18" />
      <line x1="15" x2="15" y1="6" y2="21" />
    </svg>
  );
}
