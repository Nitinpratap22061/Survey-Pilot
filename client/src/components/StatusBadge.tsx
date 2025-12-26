import { cn } from "@/lib/utils";

type StatusType = 
  | "idle" | "in_mission" | "returning" | "offline" | "charging" // Drone
  | "planned" | "in_progress" | "paused" | "completed" | "aborted"; // Mission

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; color: string; bg: string }> = {
  // Drone statuses
  idle: { label: "Idle", color: "text-slate-300", bg: "bg-slate-500/20" },
  in_mission: { label: "In Mission", color: "text-emerald-400", bg: "bg-emerald-500/20" },
  returning: { label: "Returning", color: "text-blue-400", bg: "bg-blue-500/20" },
  offline: { label: "Offline", color: "text-red-400", bg: "bg-red-500/20" },
  charging: { label: "Charging", color: "text-yellow-400", bg: "bg-yellow-500/20" },

  // Mission statuses
  planned: { label: "Planned", color: "text-blue-300", bg: "bg-blue-500/10" },
  in_progress: { label: "Active", color: "text-emerald-400", bg: "bg-emerald-500/20 animate-pulse" },
  paused: { label: "Paused", color: "text-yellow-400", bg: "bg-yellow-500/20" },
  completed: { label: "Completed", color: "text-slate-400", bg: "bg-slate-500/20" },
  aborted: { label: "Aborted", color: "text-red-400", bg: "bg-red-500/20" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.idle;
  
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-transparent",
      config.bg,
      config.color,
      status === 'in_progress' ? 'border-emerald-500/30' : '',
      className
    )}>
      {status === 'in_progress' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
      )}
      {config.label}
    </span>
  );
}
