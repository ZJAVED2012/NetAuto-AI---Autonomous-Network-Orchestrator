
import React, { useMemo, useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { NetworkDevice, MetricPoint } from '../types';
import { Activity, Zap, HardDrive, Cpu, Globe, RefreshCcw } from 'lucide-react';

interface Props {
  devices: NetworkDevice[];
}

const Monitoring: React.FC<Props> = ({ devices }) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 5000);
    return () => clearInterval(interval);
  }, []);

  // Generate dummy data for charts with slight variations for "Live" feel
  const generateData = (base: number) => {
    return Array.from({ length: 12 }, (_, i) => ({
      time: `${i * 2}:00`,
      value: Math.floor(base + Math.random() * 20 - 10)
    }));
  };

  const trafficData = useMemo(() => [
    { time: '00:00', in: 45, out: 30 },
    { time: '02:00', in: 52, out: 28 },
    { time: '04:00', in: 48, out: 35 },
    { time: '06:00', in: 61, out: 42 },
    { time: '08:00', in: 120, out: 95 },
    { time: '10:00', in: 155, out: 130 },
    { time: '12:00', in: 140, out: 125 },
    { time: '14:00', in: 130, out: 110 },
    { time: '16:00', in: 110, out: 90 },
    { time: '18:00', in: 95, out: 70 },
    { time: '20:00', in: 70, out: 55 },
    { time: '22:00', in: 55, out: 40 },
  ], [tick]);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Global Telemetry</h2>
          <p className="text-sm text-slate-500 italic">Streaming SNMPTrap and IPFIX data across active segments.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 text-xs font-bold text-slate-400 flex items-center gap-2">
            <RefreshCcw className="w-3 h-3 animate-spin" />
            Live Sync
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Network Throughput Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-400" />
              Aggregated Throughput (Gbps)
            </h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span> Tx
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
                <span className="w-2 h-2 bg-purple-400 rounded-full"></span> Rx
              </div>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="in" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorIn)" />
                <Area type="monotone" dataKey="out" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Global CPU Utilization Line Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Cpu className="w-5 h-5 text-amber-400" />
              Resource Saturation Index (%)
            </h3>
            <span className="text-[10px] font-bold text-slate-500">REAL-TIME CPU/MEM AVG</span>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={generateData(45)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map(d => (
          <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/30 transition-all group">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-blue-600/20 transition-colors">
                  <Activity className="w-4 h-4 text-emerald-400 group-hover:text-blue-400" />
                </div>
                <h4 className="font-bold text-white text-sm">{d.name}</h4>
              </div>
              <span className="text-[10px] font-bold text-slate-500 mono">{d.ip}</span>
            </div>
            
            <div className="space-y-6">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">Node Load</span>
                <span className={`text-xs font-bold ${d.cpuUsage > 80 ? 'text-rose-500' : 'text-emerald-500'}`}>{d.cpuUsage}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${d.cpuUsage > 80 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${d.cpuUsage}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Loss Rate</p>
                  <p className="text-xl font-bold text-white">0.02<span className="text-xs text-slate-600">%</span></p>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">RT Latency</p>
                  <p className="text-xl font-bold text-white">14<span className="text-xs text-slate-600">ms</span></p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Monitoring;
