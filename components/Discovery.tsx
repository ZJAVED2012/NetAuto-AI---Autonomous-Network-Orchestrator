
import React, { useState } from 'react';
import { Search, Loader2, Network, ChevronRight, Plus, Scan } from 'lucide-react';
import { NetworkDevice, DeploymentLog, Vendor, Protocol } from '../types';

interface Props {
  onAddDevice: (d: NetworkDevice) => void;
  onLog: (type: DeploymentLog['type'], message: string, deviceId: string) => void;
}

const Discovery: React.FC<Props> = ({ onAddDevice, onLog }) => {
  const [subnet, setSubnet] = useState('192.168.1.0/24');
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<any[]>([]);

  const handleScan = async () => {
    setIsScanning(true);
    setDiscoveredDevices([]);
    onLog('INFO', `Starting network scan on subnet ${subnet}...`, 'Discovery-Engine');

    // Simulate scan progression
    await new Promise(r => setTimeout(r, 2000));
    
    const mockDiscovered = [
      { id: 'd1', name: 'DIST-SW-04', ip: '192.168.1.45', vendor: 'Cisco', model: 'Catalyst 2960', status: 'Online', protocol: 'SSH' },
      { id: 'd2', name: 'INET-GW-99', ip: '192.168.1.1', vendor: 'Fortinet', model: 'FortiGate 60F', status: 'Online', protocol: 'RESTCONF' },
      { id: 'd3', name: 'UNNAMED-772', ip: '192.168.1.102', vendor: 'Ubiquiti', model: 'EdgeSwitch', status: 'Warning', protocol: 'SSH' },
    ];

    setDiscoveredDevices(mockDiscovered);
    setIsScanning(false);
    onLog('SUCCESS', `Scan complete. Found ${mockDiscovered.length} potentially manageable devices.`, 'Discovery-Engine');
  };

  const onboard = (d: any) => {
    const fullDevice: NetworkDevice = {
      ...d,
      id: Math.random().toString(36).substr(2, 9),
      cpuUsage: Math.floor(Math.random() * 30),
      memoryUsage: Math.floor(Math.random() * 40),
      uptime: '0h 1m',
      lastBackup: 'Never'
    };
    onAddDevice(fullDevice);
    setDiscoveredDevices(prev => prev.filter(x => x.id !== d.id));
    onLog('SUCCESS', `Discovered device ${fullDevice.name} onboarded successfully.`, fullDevice.name);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-600/10 text-blue-400 rounded-2xl border border-blue-600/20">
            <Scan className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Network Auto-Discovery</h2>
            <p className="text-sm text-slate-500">Automatically scan subnets to identify and onboard manageable hardware.</p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input 
              type="text" 
              value={subnet}
              onChange={(e) => setSubnet(e.target.value)}
              placeholder="Enter Subnet (e.g. 10.0.0.0/24)"
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-medium"
            />
          </div>
          <button 
            onClick={handleScan}
            disabled={isScanning}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-2xl font-bold text-white transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
          >
            {isScanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Scan className="w-5 h-5" />}
            {isScanning ? 'Scanning...' : 'Start Scan'}
          </button>
        </div>
      </div>

      {discoveredDevices.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest pl-2">Detected Devices ({discoveredDevices.length})</h3>
          <div className="grid gap-4">
            {discoveredDevices.map(device => (
              <div key={device.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between hover:border-slate-700 transition-all animate-in slide-in-from-left duration-300">
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center">
                    <Network className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-white text-lg">{device.name}</h4>
                      <span className="text-xs font-bold px-2 py-0.5 bg-slate-800 text-slate-400 rounded uppercase">{device.vendor}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                      <span className="mono">{device.ip}</span>
                      <span>•</span>
                      <span>Model: {device.model}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right mr-4">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-0.5">Discovered via</p>
                    <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">{device.protocol}</p>
                  </div>
                  <button 
                    onClick={() => onboard(device)}
                    className="flex items-center gap-2 bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold border border-emerald-600/20 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Onboard
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isScanning && (
        <div className="flex flex-col items-center justify-center py-20 space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-slate-800 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-blue-600 rounded-full animate-spin"></div>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-white">Scanning Network Topology</p>
            <p className="text-sm text-slate-500">Polling ARP tables and performing ICMP sweeps...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Discovery;
