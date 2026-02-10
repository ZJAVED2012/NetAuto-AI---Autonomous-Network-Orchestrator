
import React, { useState } from 'react';
import { DeploymentLog } from '../types';
import { Terminal, Search, Filter, Download, Info, CheckCircle2, AlertTriangle, XCircle, RotateCcw } from 'lucide-react';

interface Props {
  logs: DeploymentLog[];
}

const Logs: React.FC<Props> = ({ logs }) => {
  const [filter, setFilter] = useState('');

  const filteredLogs = logs.filter(log => 
    log.message.toLowerCase().includes(filter.toLowerCase()) || 
    log.deviceId.toLowerCase().includes(filter.toLowerCase()) ||
    log.type.toLowerCase().includes(filter.toLowerCase())
  );

  const getTypeStyle = (type: DeploymentLog['type']) => {
    switch (type) {
      case 'SUCCESS': return { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' };
      case 'ERROR': return { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-400/10' };
      case 'WARNING': return { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10' };
      case 'ROLLBACK': return { icon: RotateCcw, color: 'text-purple-400', bg: 'bg-purple-400/10' };
      default: return { icon: Info, color: 'text-blue-400', bg: 'bg-blue-400/10' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Operational Logs</h2>
          <p className="text-sm text-slate-500">Global audit trail for all automation activities</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search logs..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-600 w-64"
            />
          </div>
          <button className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 hover:text-white transition-colors">
            <Filter className="w-5 h-5" />
          </button>
          <button className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-sm font-bold text-white hover:bg-slate-800 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Timestamp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Level</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Source</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-600">
                      <Terminal className="w-12 h-12 mb-4 opacity-10" />
                      <p className="text-sm">No operation logs found matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const style = getTypeStyle(log.type);
                  return (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="mono text-xs text-slate-400 group-hover:text-slate-300">{log.timestamp}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${style.bg} ${style.color}`}>
                          <style.icon className="w-3 h-3" />
                          {log.type}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-bold text-slate-200">{log.deviceId}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-300 font-medium leading-relaxed">{log.message}</p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Logs;
