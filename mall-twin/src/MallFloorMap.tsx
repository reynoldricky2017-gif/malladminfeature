import React, { useState, useEffect } from 'react';
import { Layers, Flame, MapPin, ZoomIn, ZoomOut, RefreshCw, Eye, ShieldAlert, TrendingUp } from 'lucide-react';

export interface Zone {
  id: string;
  name: string;
  polygon: string;
  color: string;
  glowColor: string;
  density: 'High' | 'Medium' | 'Low';
  visitorCount: number;
  capacity: number;
  storesCount: number;
  revenue: number;
  x: number;
  y: number;
}

export interface StorePin {
  id: string;
  name: string;
  logo: string;
  category: string;
  x: number;
  y: number;
  revenueToday: number;
  zone: string;
  floor: string;
}

interface MallFloorMapProps {
  selectedFloor?: string;
  onSelectZone?: (zoneName: string) => void;
  onSelectStore?: (storeId: string) => void;
  liveBrands?: any[];
}

export const MallFloorMap: React.FC<MallFloorMapProps> = ({
  selectedFloor = 'Ground Floor',
  onSelectZone,
  onSelectStore,
  liveBrands = []
}) => {
  const [currentFloor, setCurrentFloor] = useState<string>(selectedFloor);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [activeZone, setActiveZone] = useState<Zone | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [viewBox, setViewBox] = useState<string>('0 0 1000 600');

  useEffect(() => {
    setCurrentFloor(selectedFloor);
  }, [selectedFloor]);

  // Floor layout zones defined with SVG polygon points
  const groundFloorZones: Zone[] = [
    {
      id: 'z-atrium',
      name: 'Central Atrium',
      polygon: '400,180 600,180 650,300 600,420 400,420 350,300',
      color: 'rgba(59, 130, 246, 0.15)',
      glowColor: '#3b82f6',
      density: 'High',
      visitorCount: 480,
      capacity: 600,
      storesCount: 4,
      revenue: 7250000,
      x: 500,
      y: 300
    },
    {
      id: 'z-north',
      name: 'North Wing',
      polygon: '350,60 650,60 600,170 400,170',
      color: 'rgba(239, 68, 68, 0.15)',
      glowColor: '#ef4444',
      density: 'High',
      visitorCount: 390,
      capacity: 450,
      storesCount: 3,
      revenue: 5880000,
      x: 500,
      y: 115
    },
    {
      id: 'z-east',
      name: 'East Wing',
      polygon: '660,180 940,180 940,420 660,420',
      color: 'rgba(245, 158, 11, 0.15)',
      glowColor: '#f59e0b',
      density: 'Medium',
      visitorCount: 240,
      capacity: 400,
      storesCount: 3,
      revenue: 4700000,
      x: 800,
      y: 300
    },
    {
      id: 'z-south',
      name: 'South Wing',
      polygon: '400,430 600,430 650,540 350,540',
      color: 'rgba(16, 185, 129, 0.15)',
      glowColor: '#10b981',
      density: 'Low',
      visitorCount: 160,
      capacity: 400,
      storesCount: 2,
      revenue: 2980000,
      x: 500,
      y: 485
    },
    {
      id: 'z-west',
      name: 'West Wing',
      polygon: '60,180 340,180 340,420 60,420',
      color: 'rgba(139, 92, 246, 0.15)',
      glowColor: '#8b5cf6',
      density: 'Medium',
      visitorCount: 210,
      capacity: 350,
      storesCount: 3,
      revenue: 3100000,
      x: 200,
      y: 300
    }
  ];

  const firstFloorZones: Zone[] = [
    {
      id: 'z-f1-north',
      name: 'Fashion Promenade (North)',
      polygon: '350,60 650,60 600,240 400,240',
      color: 'rgba(236, 72, 153, 0.18)',
      glowColor: '#ec4899',
      density: 'High',
      visitorCount: 420,
      capacity: 500,
      storesCount: 4,
      revenue: 2450000,
      x: 500,
      y: 150
    },
    {
      id: 'z-f1-south',
      name: 'South Atrium Deck',
      polygon: '350,360 650,360 600,540 400,540',
      color: 'rgba(14, 165, 233, 0.18)',
      glowColor: '#0ea5e9',
      density: 'Medium',
      visitorCount: 210,
      capacity: 400,
      storesCount: 3,
      revenue: 1200000,
      x: 500,
      y: 450
    }
  ];

  const zones = currentFloor === '1st Floor' ? firstFloorZones : groundFloorZones;

  const storePins: StorePin[] = [
    { id: '1', name: 'Rolex Boutique', logo: '👑', category: 'Luxury', x: 500, y: 260, revenueToday: 2900000, zone: 'Central Atrium', floor: 'Ground Floor' },
    { id: '2', name: 'Nike Flagship', logo: '👟', category: 'Fashion', x: 500, y: 110, revenueToday: 845000, zone: 'North Wing', floor: '1st Floor' },
    { id: '3', name: 'Apple Experience Store', logo: '🍎', category: 'Electronics', x: 800, y: 280, revenueToday: 4120000, zone: 'East Wing', floor: 'Ground Floor' },
    { id: '4', name: 'Zara Flagship', logo: '👗', category: 'Fashion', x: 500, y: 480, revenueToday: 620000, zone: 'South Wing', floor: '1st Floor' },
    { id: '5', name: 'Starbucks Reserve', logo: '☕', category: 'Food', x: 440, y: 340, revenueToday: 185000, zone: 'Central Atrium', floor: 'Ground Floor' },
    { id: '6', name: 'Gucci Boutique', logo: '👜', category: 'Luxury', x: 420, y: 120, revenueToday: 2150000, zone: 'North Wing', floor: 'Ground Floor' },
    { id: '7', name: 'Louis Vuitton', logo: '💎', category: 'Luxury', x: 560, y: 340, revenueToday: 3400000, zone: 'Central Atrium', floor: 'Ground Floor' },
    { id: '8', name: 'Sephora Lounge', logo: '💄', category: 'Accessories', x: 200, y: 280, revenueToday: 390000, zone: 'West Wing', floor: '1st Floor' }
  ];

  const handleZoneClick = (z: Zone) => {
    setActiveZone(z);
    setViewBox(`${z.x - 250} ${z.y - 200} 500 400`);
    setZoomLevel(1.5);
    if (onSelectZone) onSelectZone(z.name);
  };

  const handleResetZoom = () => {
    setActiveZone(null);
    setViewBox('0 0 1000 600');
    setZoomLevel(1);
  };

  return (
    <div className="relative w-full bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white shadow-2xl overflow-hidden select-none">
      
      {/* MAP HEADER CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 z-10 relative">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              AXIONIX 2D Spatial Twin Map
              <span className="bg-emerald-500/20 text-emerald-400 text-xs font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 animate-pulse">
                Live SSE Telemetry
              </span>
            </h3>
            <p className="text-xs text-slate-400">Interactive polygon zones, real-time footfall density heatmap, and live store pins</p>
          </div>
        </div>

        {/* TOOLBAR BUTTONS */}
        <div className="flex items-center space-x-2 bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700">
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              showHeatmap ? 'bg-gradient-to-r from-amber-500 to-red-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Heatmap Overlay</span>
          </button>

          <div className="h-4 w-[1px] bg-slate-700 mx-1"></div>

          <button
            onClick={handleResetZoom}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/60 rounded-xl transition-all"
            title="Reset View"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* FLOOR SELECTOR TABS */}
      <div className="flex items-center space-x-2 mb-4">
        {['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor'].map(f => (
          <button
            key={f}
            onClick={() => { setCurrentFloor(f); handleResetZoom(); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              currentFloor === f
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 border border-blue-400/30'
                : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* SVG INTERACTIVE FLOOR MAP */}
      <div className="relative w-full h-[450px] bg-slate-950/80 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
        <svg
          viewBox={viewBox}
          className="w-full h-full transition-all duration-700 ease-out"
        >
          <defs>
            {/* Pulsing Gradient for High Density Zones */}
            <radialGradient id="highDensityGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
            </radialGradient>
            <radialGradient id="mediumDensityGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </radialGradient>
          </defs>

          {/* BACKGROUND MALL ARCHITECTURE OUTLINE */}
          <rect x="50" y="40" width="900" height="520" rx="30" fill="#0f172a" stroke="#1e293b" strokeWidth="4" />
          <path d="M 50 300 L 950 300 M 500 40 L 500 560" stroke="#1e293b" strokeWidth="2" strokeDasharray="6 6" />

          {/* POLYGON ZONES */}
          {zones.map(z => {
            const isSelected = activeZone?.id === z.id;
            return (
              <g key={z.id} className="cursor-pointer group" onClick={() => handleZoneClick(z)}>
                {/* Glow Backdrop */}
                {showHeatmap && (
                  <polygon
                    points={z.polygon}
                    fill={z.density === 'High' ? 'url(#highDensityGlow)' : 'url(#mediumDensityGlow)'}
                    className="animate-pulse"
                  />
                )}

                {/* Main Zone Polygon */}
                <polygon
                  points={z.polygon}
                  fill={z.color}
                  stroke={isSelected ? '#ffffff' : z.glowColor}
                  strokeWidth={isSelected ? '4' : '2.5'}
                  className="transition-all duration-300 group-hover:fill-opacity-40"
                />

                {/* Zone Label & Visitor Count */}
                <text
                  x={z.x}
                  y={z.y - 10}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="bold"
                  className="pointer-events-none drop-shadow-md"
                >
                  {z.name}
                </text>
                <text
                  x={z.x}
                  y={z.y + 12}
                  textAnchor="middle"
                  fill={z.density === 'High' ? '#fca5a5' : '#fde68a'}
                  fontSize="11"
                  fontWeight="600"
                  className="pointer-events-none"
                >
                  👤 {z.visitorCount} visitors ({z.density})
                </text>
              </g>
            );
          })}

          {/* STORE PINS ON THE MAP */}
          {storePins
            .filter(sp => sp.floor === currentFloor)
            .map(sp => (
              <g
                key={sp.id}
                transform={`translate(${sp.x}, ${sp.y})`}
                className="cursor-pointer group"
                onClick={() => onSelectStore && onSelectStore(sp.id)}
              >
                {/* Pin Circle */}
                <circle
                  r="18"
                  fill="#1e293b"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                  className="transition-transform group-hover:scale-125"
                />
                <text textAnchor="middle" y="6" fontSize="16">
                  {sp.logo}
                </text>

                {/* Revenue Badge Floating Label */}
                <foreignObject x="-60" y="-45" width="120" height="30">
                  <div className="bg-slate-900/90 text-[10px] font-extrabold text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/40 text-center shadow-lg backdrop-blur-sm truncate">
                    ₹{(sp.revenueToday / 100000).toFixed(1)}L Today
                  </div>
                </foreignObject>
              </g>
            ))}
        </svg>

        {/* ACTIVE ZONE OVERLAY PANEL */}
        {activeZone && (
          <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 backdrop-blur-md p-4 rounded-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-4 animate-in slide-in-from-bottom-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-100">{activeZone.name}</h4>
                <p className="text-xs text-slate-400">
                  Capacity: <span className="text-slate-200 font-semibold">{activeZone.visitorCount}/{activeZone.capacity}</span> | Status: <span className="text-emerald-400 font-semibold">{activeZone.density} Density</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-xs">
              <div className="text-right">
                <span className="text-slate-400 block">Est. Revenue</span>
                <span className="text-emerald-400 font-bold text-sm">₹{(activeZone.revenue / 100000).toFixed(2)} Lakhs</span>
              </div>
              <button
                onClick={handleResetZoom}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700"
              >
                Reset Zoom
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
