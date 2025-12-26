import { useStats } from "@/hooks/use-stats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { Loader2 } from "lucide-react";

const mockActivityData = [
  { name: 'Mon', hours: 4, missions: 2 },
  { name: 'Tue', hours: 6, missions: 3 },
  { name: 'Wed', hours: 8, missions: 5 },
  { name: 'Thu', hours: 5, missions: 3 },
  { name: 'Fri', hours: 9, missions: 6 },
  { name: 'Sat', hours: 2, missions: 1 },
  { name: 'Sun', hours: 1, missions: 1 },
];

export default function Analytics() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) return <div className="flex h-96 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Analytics</h2>
        <p className="text-muted-foreground mt-1">Operational metrics and fleet performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border/50 bg-card/40">
          <CardHeader>
            <CardTitle>Flight Activity (This Week)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="missions" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/40">
          <CardHeader>
            <CardTitle>Flight Hours</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={mockActivityData}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                 <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                   itemStyle={{ color: '#fff' }}
                 />
                 <Line type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 4 }} activeDot={{ r: 6 }} />
               </LineChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-primary">Efficiency Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-primary">94%</div>
            <p className="text-xs text-muted-foreground mt-1">Mission completion rate</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/40 border-border/50">
           <CardHeader>
             <CardTitle className="text-sm font-medium text-muted-foreground">Total Surveys</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-4xl font-bold text-foreground">{stats?.completedSurveys}</div>
             <p className="text-xs text-muted-foreground mt-1">+12% from last month</p>
           </CardContent>
        </Card>

        <Card className="bg-card/40 border-border/50">
           <CardHeader>
             <CardTitle className="text-sm font-medium text-muted-foreground">Total Flight Time</CardTitle>
           </CardHeader>
           <CardContent>
             <div className="text-4xl font-bold text-foreground">{stats?.totalFlightHours}h</div>
             <p className="text-xs text-muted-foreground mt-1">Across {stats?.activeDrones} active drones</p>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
