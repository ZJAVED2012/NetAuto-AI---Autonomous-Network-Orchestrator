
import React from 'react';
import { 
  Activity, 
  Server, 
  ShieldCheck, 
  AlertCircle,
  TrendingUp,
  Cpu,
  ArrowUpRight,
  ArrowDownRight,
  // Added Terminal icon to fix "Cannot find name 'Terminal'" error
  Terminal
} from 'lucide-react';
import { NetworkDevice, DeploymentLog } from '../types';

interface Props {
  devices: NetworkDevice[];
  logs: DeploymentLog[];
  onNavigate: (tab: string) => void;
}

const Dashboard: React.FC<Props> = ({ devices, logs, onNavigate }) => {
  const onlineCount = devices.filter(d => d.status === 'Online').length;
  const warningCount = devices.filter(d => d.status === 'Warning').length;
  const errorCount = devices.filter(d => d.status === 'Error').length;

  const stats = [
    { label: 'Network Availability', value: '99.98%', trend: '+0.02%', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Active Devices', value: onlineCount, total: devices.length, icon: Server, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Security Threats', value: '0', trend: '-2', icon: ShieldCheck, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Active Alerts', value: warningCount + errorCount, icon: AlertCircle, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-slate-700 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                <stat.icon className="w-6 h-6" />
              </div>
              {stat.trend && (
                <div className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 ${stat.trend.startsWith('+') ? 'bg-emerald-400/10 text-emerald-400' : 'bg-rose-400/10 text-rose-400'}`}>
                  {stat.trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </div>
              )}
            </div>
            <div>
              <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-white mt-1">{stat.value}</h3>
                {stat.total && <span className="text-slate-600 font-medium">/ {stat.total}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Device Health List */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              Critical Infrastructure Health
            </h3>
            <button onClick={() => onNavigate('inventory')} className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors">View All Devices</button>
          </div>
          <div className="divide-y divide-slate-800 overflow-hidden">
            {devices.slice(0, 5).map(device => (
              <div key={device.id} className="p-4 hover:bg-slate-800/40 transition-colors flex items-center gap-6">
                <div className="flex-1">
                  <p className="font-semibold text-white">{device.name}</p>
                  <p className="text-xs text-slate-500">{device.vendor} • {device.ip}</p>
                </div>
                <div className="flex items-center gap-8 text-sm">
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-slate-500 mb-1 flex items-center gap-1"><Cpu className="w-3 h-3" /> CPU</span>
                    <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${device.cpuUsage > 80 ? 'bg-rose-500' : device.cpuUsage > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${device.cpuUsage}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    device.status === 'Online' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    device.status === 'Warning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    {device.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations History */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col">
          <div className="p-6 border-b border-slate-800">
            <h3 className="font-bold text-lg">Recent Operations</h3>
          </div>
          <div className="p-6 space-y-6 flex-1 overflow-y-auto max-h-[400px]">
            {logs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
                <Terminal className="w-12 h-12 mb-4 opacity-20" />
                <p>No recent logs to display</p>
              </div>
            ) : (
              logs.map(log => (
                <div key={log.id} className="flex gap-4">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                    log.type === 'SUCCESS' ? 'bg-emerald-400' : 
                    log.type === 'ERROR' ? 'bg-rose-400' : 
                    'bg-blue-400'
                  }`} />
                  <div>
                    <p className="text-sm font-medium text-slate-200">{log.message}</p>
                    <p className="text-[10px] text-slate-500 uppercase mt-1 tracking-wider font-bold">
                      {log.timestamp} • {log.deviceId}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
