import React, { useState, useEffect } from 'react';
import { Radio, Video, AlertTriangle, ShieldCheck, Flame, Play, Pause, RotateCcw, Activity } from 'lucide-react';

interface SensorNode {
  id: string;
  zone_id: string;
  zone_name: string;
  status: 'Online' | 'Warning' | 'Offline';
  camera_url: string;
  count: number;
  threshold: number;
}

export const FootfallSensorView: React.FC = () => {
  const [sensors, setSensors] = useState<SensorNode[]>([
    { id: 'sns-101', zone_id: 'zone-1', zone_name: 'Central Atrium North Gate', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', count: 480, threshold: 600 },
    { id: 'sns-102', zone_id: 'zone-2', zone_name: 'North Wing Main Entrance', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', count: 390, threshold: 400 },
    { id: 'sns-103', zone_id: 'zone-3', zone_name: 'East Wing Escalator Bank', status: 'Online', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', count: 240, threshold: 350 },
    { id: 'sns-104', zone_id: 'zone-4', zone_name: 'South Wing Loading Bay Gate', status: 'Warning', camera_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4', count: 310, threshold: 300 }
  ]);

  const [activeSensor, setActiveSensor] = useState<SensorNode>(sensors[0]);
  const [historyHour, setHistoryHour] = useState<number>(12);
  const [isPlayingReplay, setIsPlayingReplay] = useState<boolean>(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/sensors')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.sensors && data.sensors.length > 0) {
          setSensors(data.sensors);
        }
      })
      .catch(() => {});
  }, []);

  const simulateIngestFootfall = (direction: 'in' | 'out') => {
    fetch('http://localhost:5000/api/sensors/footfall', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone_id: activeSensor.zone_id, count: 5, direction })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.zone) {
          setSensors(prev => prev.map(s => s.id === activeSensor.id ? { ...s, count: data.zone.count } : s));
          setActiveSensor(prev => ({ ...prev, count: data.zone.count }));
        }
      })
      .catch(() => {
        const delta = direction === 'in' ? 5 : -5;
        const newCnt = Math.max(0, activeSensor.count + delta);
        setActiveSensor(prev => ({ ...prev, count: newCnt }));
      });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-600 animate-pulse" />
            CCTV &amp; Physical Footfall Sensor Network
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time IoT sensor telemetry (Xovis/Sensormatic/Raspberry Pi), RTSP live streams, &amp; fire safety occupancy compliance.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => simulateIngestFootfall('in')}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            + Ingest +5 Entry
          </button>
          <button
            onClick={() => simulateIngestFootfall('out')}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 cursor-pointer"
          >
            - Ingest -5 Exit
          </button>
        </div>
      </div>

      {/* Sensor Nodes Status Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sensors.map(s => {
          const isSelected = activeSensor.id === s.id;
          const isOverCapacity = s.count > s.threshold;
          return (
            <div
              key={s.id}
              onClick={() => setActiveSensor(s)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected ? 'bg-slate-900 text-white border-blue-500 shadow-xl' : 'bg-white text-slate-900 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">{s.id}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 ${
                  s.status === 'Online' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {s.status}
                </span>
              </div>

              <h4 className="font-bold text-sm mt-2 truncate">{s.zone_name}</h4>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl font-black">{s.count} Visitors</span>
                <span className="text-xs text-slate-400">Limit: {s.threshold}</span>
              </div>

              {isOverCapacity && (
                <div className="mt-2 p-1.5 bg-rose-500/20 border border-rose-500/30 rounded-xl text-[10px] text-rose-400 font-bold flex items-center space-x-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>OCCUPANCY FIRE SAFETY ALERT</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Live CCTV Video Feed & Telemetry Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CCTV Player */}
        <div className="lg:col-span-2 bg-slate-950 p-5 rounded-3xl border border-slate-800 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Video className="w-5 h-5 text-rose-500 animate-pulse" />
              <h3 className="font-bold text-sm">Live RTSP Stream — {activeSensor.zone_name}</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              RTSP 1080p @ 60 FPS
            </span>
          </div>

          <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
            <video
              src={activeSensor.camera_url}
              autoPlay
              muted
              loop
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-xl text-[11px] font-mono text-white border border-slate-700 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              <span>REC • LIVE GATE SENSOR #101</span>
            </div>
          </div>
        </div>

        {/* Dwell Time & Density Analytics */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
            <Activity className="w-4 h-4 text-blue-600" />
            <span>Zone Dwell Time Analytics</span>
          </h3>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Avg Dwell Time</span>
                <span className="text-blue-600">54 Mins</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full w-[65%] rounded-full"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Pass-through Rate</span>
                <span className="text-emerald-600">18.4 / min</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[82%] rounded-full"></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Zone Capacity Ratio</span>
                <span className="text-amber-600">{Math.round((activeSensor.count / activeSensor.threshold) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, Math.round((activeSensor.count / activeSensor.threshold) * 100))}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Density Scrub Slider */}
      <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-white space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-sm">7-Day Historical Footfall Density Scrub Replay</h3>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsPlayingReplay(!isPlayingReplay)}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer"
            >
              {isPlayingReplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingReplay ? 'Pause' : 'Play Replay'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono text-slate-400">
            <span>08:00 AM (Opening)</span>
            <span className="text-amber-400 font-bold">Scrubbed Time: {historyHour}:00 PM</span>
            <span>11:00 PM (Closing)</span>
          </div>

          <input
            type="range"
            min="8"
            max="23"
            value={historyHour}
            onChange={e => setHistoryHour(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
