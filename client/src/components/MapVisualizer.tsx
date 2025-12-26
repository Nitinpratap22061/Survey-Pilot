import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Point {
  lat: number;
  lng: number;
  alt?: number;
}

interface MapVisualizerProps {
  waypoints?: Point[];
  droneLocation?: Point;
  className?: string;
  showGrid?: boolean;
}

/**
 * A tactical map visualizer using SVG.
 * Since we don't have real map tiles, we normalize lat/lng to a 0-100 coordinate space
 * relative to the bounding box of the waypoints.
 */
export function MapVisualizer({ waypoints = [], droneLocation, className, showGrid = true }: MapVisualizerProps) {
  // Calculate bounding box to normalize coordinates
  const bounds = useMemo(() => {
    if (waypoints.length === 0) return { minLat: 0, maxLat: 100, minLng: 0, maxLng: 100 };
    
    const lats = waypoints.map(p => p.lat);
    const lngs = waypoints.map(p => p.lng);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    // Add padding
    const latPadding = (maxLat - minLat) * 0.2 || 0.001;
    const lngPadding = (maxLng - minLng) * 0.2 || 0.001;
    
    return {
      minLat: minLat - latPadding,
      maxLat: maxLat + latPadding,
      minLng: minLng - lngPadding,
      maxLng: maxLng + lngPadding
    };
  }, [waypoints]);

  const normalize = (lat: number, lng: number) => {
    const y = 100 - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100; // Invert Y for SVG
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
    return { x, y };
  };

  const pathD = useMemo(() => {
    if (waypoints.length < 2) return "";
    return waypoints.map((p, i) => {
      const { x, y } = normalize(p.lat, p.lng);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(" ");
  }, [waypoints, bounds]);

  return (
    <div className={`relative w-full h-full bg-slate-900/50 rounded-xl overflow-hidden border border-border/50 ${className}`}>
      {/* Grid Background */}
      {showGrid && (
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ 
               backgroundImage: 'linear-gradient(#4ade80 1px, transparent 1px), linear-gradient(90deg, #4ade80 1px, transparent 1px)',
               backgroundSize: '40px 40px'
             }} 
        />
      )}

      <svg className="w-full h-full p-8" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Connection Lines */}
        <path 
          d={pathD} 
          fill="none" 
          stroke="rgba(74, 222, 128, 0.3)" 
          strokeWidth="1" 
          strokeDasharray="4 2"
        />

        {/* Waypoints */}
        {waypoints.map((p, i) => {
          const { x, y } = normalize(p.lat, p.lng);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="1.5" className="fill-emerald-500/50" />
              <text x={x + 3} y={y + 3} fontSize="3" fill="rgba(255,255,255,0.4)" className="font-mono">{i + 1}</text>
            </g>
          );
        })}

        {/* Drone Location */}
        {droneLocation && (
          <motion.g
            initial={false}
            animate={normalize(droneLocation.lat, droneLocation.lng)}
            transition={{ type: "spring", stiffness: 50, damping: 10 }}
          >
            {/* Pulsing effect */}
            <circle r="8" fill="rgba(74, 222, 128, 0.2)">
              <animate attributeName="r" from="4" to="8" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
            </circle>
            {/* Drone Icon */}
            <circle r="3" fill="#4ade80" stroke="#fff" strokeWidth="0.5" />
          </motion.g>
        )}
      </svg>
      
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-md border border-white/10 text-[10px] text-emerald-400 font-mono">
        TACTICAL VIEW // SATELLITE OFFLINE
      </div>
    </div>
  );
}
