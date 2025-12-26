import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar, MobileNav } from "@/components/Navigation";
import NotFound from "@/pages/not-found";

// Pages
import Dashboard from "@/pages/Dashboard";
import Fleet from "@/pages/Fleet";
import Missions from "@/pages/Missions";
import CreateMission from "@/pages/CreateMission";
import MissionDetails from "@/pages/MissionDetails";
import Analytics from "@/pages/Analytics";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/fleet" component={Fleet} />
      <Route path="/missions" component={Missions} />
      <Route path="/missions/new" component={CreateMission} />
      <Route path="/missions/:id" component={MissionDetails} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground font-sans flex flex-col md:flex-row">
          <Sidebar />
          <MobileNav />
          <main className="flex-1 p-6 md:p-8 overflow-y-auto h-screen scroll-smooth">
            <div className="max-w-7xl mx-auto pb-10">
              <Router />
            </div>
          </main>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
