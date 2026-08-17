import React from 'react';
import ReactDOM from 'react-dom/client';
import { MallFloorMap } from './MallFloorMap';
import { ExternalLink, Building2, ShoppingBag } from 'lucide-react';
import './index.css';

const StandaloneMallTwinApp = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Interconnected Header Bar */}
      <header className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20">
            AX
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              AXIONIX Mall Twin
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase">
                Standalone Spatial Map
              </span>
            </h1>
            <p className="text-xs text-slate-400">Interactive 2D Spatial Floor Plan &amp; Live Telemetry Engine</p>
          </div>
        </div>

        {/* Interconnection Links */}
        <div className="flex items-center space-x-3">
          <a
            href="https://axionix-admin-dashboard.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center space-x-1.5 transition-all"
          >
            <Building2 className="w-4 h-4" />
            <span>Open Admin Dashboard</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          <a
            href="https://axionix-customer-portal.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Open Guest WiFi Portal</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>
      </header>

      {/* Main Map Viewer */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 flex-1 w-full space-y-6">
        <MallFloorMap />
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 p-4 text-center text-xs text-slate-500 font-medium">
        AXIONIX OS • Standalone Mall Twin Spatial Telemetry Hub
      </footer>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <StandaloneMallTwinApp />
  </React.StrictMode>
);
