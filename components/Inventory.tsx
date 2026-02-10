
import React, { useState } from 'react';
import { NetworkDevice, DeploymentLog, Vendor, Protocol } from '../types';
import { 
  Plus, 
  Trash2, 
  RefreshCcw, 
  Network,
  Cpu,
  HardDrive,
  Loader2,
  Lock,
  Globe
} from 'lucide-react';

interface Props {
  devices: NetworkDevice[];
  setDevices: React.Dispatch<React.SetStateAction<NetworkDevice[]>>;
  onLog: (type: DeploymentLog['type'], message: string, deviceId: string) => void;
}

const Inventory: React.FC<Props> = ({ devices, setDevices, onLog }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const [newDevice, setNewDevice] = useState<Partial<NetworkDevice>>({
    vendor: 'Cisco',
    protocol: 'SSH',
    status: 'Online',
    username: 'admin',
    password: ''
  });

  const handleSyncDevice = async (id: string) => {
    setSyncingIds(prev => new Set(prev).add(id));
    const device = devices.find(d => d.id === id);
    if (!device) return;

    onLog('INFO', `Initializing Telemetry Sync for ${device.name}...`, device.name);
    
    // Simulate real network latency for telemetry gathering
    await new Promise(r => setTimeout(r, 2000));
    
    setDevices(prev => prev.map(d => {
      if (d.id === id) {
        return {
          ...d,
          cpuUsage: Math.floor(Math.random() * 85),
          memoryUsage: Math.floor(Math.random() * 75),
          status: 'Online',
          uptime: `${Math.floor(Math.random() * 100)}d ${Math.floor(Math.random() * 24)}h`
        };
      }
      return d;
    }));
    
    setSyncingIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    
    onLog('SUCCESS', `Real-time state synchronized for ${device.name}.`, device.name);
  };

  const handleAdd = () => {
    if (!newDevice.name || !newDevice.ip) return;
    const device: NetworkDevice = {
      id: Math.random().toString(36).substr(2, 9),
      name: newDevice.name!,
      ip: newDevice.ip!,
      vendor: newDevice.vendor as Vendor,
      model: newDevice.model || 'NextGen',
      status: 'Online',
      protocol: newDevice.protocol as Protocol,
      username: newDevice.username,
      password: newDevice.password,
      cpuUsage: 0,
      memoryUsage: 0,
      uptime: '0s',
      lastBackup: new Date().toISOString().split('T')[0]
    };
    setDevices(prev => [...prev, device]);
    onLog('INFO', `New node [${device.name}] onboarded into global inventory.`, device.name);
    setShowAddModal(false);
  };

  const removeDevice = (id: string, name: string) => {
    if (confirm(`Confirm decommissioning of ${name}?`)) {
      setDevices(prev => prev.filter(d => d.id !== id));
      onLog('WARNING', `Node ${name} removed from active management.`, 'System');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Device Inventory</h2>
          <p className="text-sm text-slate-500">Global multi-vendor hardware management</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus className="w-5 h-5" />
          Add Node
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {devices.map(device => (
          <div key={device.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all group relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600/40 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl transition-colors ${
                  device.status === 'Online' ? 'bg-emerald-400/10 text-emerald-400' :
                  device.status === 'Warning' ? 'bg-amber-400/10 text-amber-400' :
                  'bg-rose-400/10 text-rose-400'
                }`}>
                  <Network className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors">{device.name}</h3>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{device.vendor} • {device.model}</p>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleSyncDevice(device.id)}
                  title="Force Sync"
                  disabled={syncingIds.has(device.id)}
                  className={`p-2 rounded-lg transition-colors ${syncingIds.has(device.id) ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:bg-slate-800 hover:text-blue-400'}`}
                >
                  {syncingIds.has(device.id) ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCcw className="w-5 h-5" />}
                </button>
                <button 
                  onClick={() => removeDevice(device.id, device.name)}
                  className="p-2 text-slate-600 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">IP End-Point</p>
                <p className="text-sm font-bold text-slate-300 mono">{device.ip}</p>
              </div>
              <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Stack Protocol</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                  <p className="text-sm font-bold text-slate-300">{device.protocol}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold">
                  <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> Processor</span>
                  <span className={device.cpuUsage > 80 ? 'text-rose-400' : ''}>{device.cpuUsage}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-700 ${device.cpuUsage > 80 ? 'bg-rose-500' : 'bg-blue-600'}`} style={{ width: `${device.cpuUsage}%` }}></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold">
                  <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" /> Buffer Memory</span>
                  <span>{device.memoryUsage}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600 transition-all duration-700" style={{ width: `${device.memoryUsage}%` }}></div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-500">Uptime: <span className="text-slate-300 font-bold">{device.uptime}</span></span>
              <button 
                onClick={() => handleSyncDevice(device.id)}
                disabled={syncingIds.has(device.id)}
                className="flex items-center gap-1 text-blue-400 hover:text-blue-300 disabled:text-slate-600 transition-colors"
              >
                {syncingIds.has(device.id) ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCcw className="w-3 h-3" />}
                {syncingIds.has(device.id) ? 'Tele-Syncing...' : 'Sync Live'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold text-white mb-6">Device Onboarding</h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">Identifier / Hostname</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600"
                  onChange={e => setNewDevice({...newDevice, name: e.target.value})}
                  placeholder="e.g. CORE-SWITCH-01"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">Management IP</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600"
                  onChange={e => setNewDevice({...newDevice, ip: e.target.value})}
                  placeholder="10.x.x.x"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">OS / Vendor</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-blue-600"
                    onChange={e => setNewDevice({...newDevice, vendor: e.target.value as Vendor})}
                  >
                    <option value="Cisco">Cisco (IOS/XE)</option>
                    <option value="Juniper">Juniper (Junos)</option>
                    <option value="MikroTik">MikroTik (RouterOS)</option>
                    <option value="Fortinet">Fortinet (FortiOS)</option>
                    <option value="PaloAlto">Palo Alto (PAN-OS)</option>
                    <option value="Arista">Arista (EOS)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">Access Method</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-blue-600"
                    onChange={e => setNewDevice({...newDevice, protocol: e.target.value as Protocol})}
                  >
                    <option value="SSH">Secure Shell (SSH)</option>
                    <option value="RESTCONF">RESTCONF (HTTPS)</option>
                    <option value="API">Vendor API</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5 flex items-center gap-1"><Lock className="w-3 h-3" /> Admin User</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600"
                    value={newDevice.username}
                    onChange={e => setNewDevice({...newDevice, username: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-600"
                    onChange={e => setNewDevice({...newDevice, password: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 border border-slate-800 rounded-xl font-bold text-slate-400 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAdd}
                className="flex-1 py-3 bg-blue-600 rounded-xl font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20 transition-all"
              >
                Onboard Node
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
