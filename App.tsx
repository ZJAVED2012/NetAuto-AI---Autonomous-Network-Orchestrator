
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Network, 
  Terminal, 
  Activity, 
  Database, 
  Search, 
  Zap, 
  Settings,
  Link,
  Unlink,
  MessageSquare,
  Eye,
  MapPin,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { NetworkDevice, DeploymentLog } from './types';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Orchestrator from './components/Orchestrator';
import Discovery from './components/Discovery';
import Monitoring from './components/Monitoring';
import Logs from './components/Logs';
import AiAssistant from './components/AiAssistant';
import VisualAnalyzer from './components/VisualAnalyzer';
import NetworkMap from './components/NetworkMap';
import ImageGenerator from './components/ImageGenerator';

const INITIAL_DEVICES: NetworkDevice[] = [
  { id: '1', name: 'CORE-SW-01', ip: '192.168.1.1', vendor: 'Cisco', model: 'Catalyst 9300', status: 'Online', protocol: 'SSH', cpuUsage: 12, memoryUsage: 45, uptime: '142d 04h', lastBackup: '2023-10-25' },
  { id: '2', name: 'EDGE-RT-01', ip: '10.0.0.1', vendor: 'Juniper', model: 'MX240', status: 'Online', protocol: 'NETCONF', cpuUsage: 25, memoryUsage: 68, uptime: '22d 12h', lastBackup: '2023-10-24' },
  { id: '3', name: 'WIFI-CTRL-01', ip: '192.168.10.5', vendor: 'MikroTik', model: 'CCR1036', status: 'Warning', protocol: 'RESTCONF', cpuUsage: 88, memoryUsage: 92, uptime: '05d 01h', lastBackup: '2023-10-20' },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [devices, setDevices] = useState<NetworkDevice[]>(INITIAL_DEVICES);
  const [logs, setLogs] = useState<DeploymentLog[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isBridgeConnected, setBridgeConnected] = useState(false);
  const [deploymentMode, setDeploymentMode] = useState<'Simulation' | 'Production'>('Simulation');
  const [isAiDrawerOpen, setAiDrawerOpen] = useState(false);

  useEffect(() => {
    const checkBridge = async () => {
      try {
        const response = await fetch('http://localhost:5000/status', { mode: 'cors' });
        if (response.ok) setBridgeConnected(true);
        else setBridgeConnected(false);
      } catch (e) {
        setBridgeConnected(false);
      }
    };
    const timer = setInterval(checkBridge, 5000);
    checkBridge();
    return () => clearInterval(timer);
  }, []);

  const addLog = (type: DeploymentLog['type'], message: string, deviceId: string = 'System') => {
    const newLog: DeploymentLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      deviceId
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Device Inventory', icon: Database },
    { id: 'discovery', label: 'Auto Discovery', icon: Search },
    { id: 'orchestrator', label: 'AI Orchestrator', icon: Zap },
    { id: 'visual-analyzer', label: 'Vision AI', icon: Eye },
    { id: 'network-map', label: 'Geo Mapping', icon: MapPin },
    { id: 'image-generator', label: 'Design Visuals', icon: ImageIcon },
    { id: 'monitoring', label: 'Live Metrics', icon: Activity },
    { id: 'logs', label: 'Operations Log', icon: Terminal },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard devices={devices} logs={logs} onNavigate={setActiveTab} />;
      case 'inventory': return <Inventory devices={devices} setDevices={setDevices} onLog={addLog} />;
      case 'orchestrator': return <Orchestrator devices={devices} onLog={addLog} deploymentMode={deploymentMode} isBridgeConnected={isBridgeConnected} />;
      case 'discovery': return <Discovery onAddDevice={(d) => setDevices(prev => [...prev, d])} onLog={addLog} />;
      case 'visual-analyzer': return <VisualAnalyzer onLog={addLog} />;
      case 'network-map': return <NetworkMap />;
      case 'image-generator': return <ImageGenerator />;
      case 'monitoring': return <Monitoring devices={devices} />;
      case 'logs': return <Logs logs={logs} />;
      default: return <Dashboard devices={devices} logs={logs} onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col z-20 shadow-2xl`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-600/20">
              <Network className="w-6 h-6 text-white" />
            </div>
            {isSidebarOpen && <span className="font-bold text-xl tracking-tight text-white">NetAuto <span className="text-blue-500">AI</span></span>}
          </div>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-slate-500 hover:text-white transition-colors">
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
        
        <nav className="flex-1 mt-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-inner' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span className="font-medium text-sm whitespace-nowrap">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4 bg-slate-900/50">
          {isSidebarOpen && (
            <div className={`px-4 py-3 bg-slate-950/80 rounded-xl border transition-colors ${isBridgeConnected ? 'border-emerald-500/20 shadow-emerald-500/5' : 'border-slate-800'}`}>
               <p className="text-[9px] uppercase font-bold text-slate-500 mb-2">Bridge Protocol</p>
               <div className="flex items-center gap-2">
                 {isBridgeConnected ? (
                   <>
                     <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                     <span className="text-xs text-emerald-400 font-bold">Relay Active</span>
                   </>
                 ) : (
                   <>
                     <div className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                     <span className="text-xs text-rose-400 font-bold">Bridge Lost</span>
                   </>
                 )}
               </div>
            </div>
          )}
          <button className="flex items-center gap-3 w-full px-4 py-3 text-slate-400 hover:text-white transition-colors text-sm font-medium">
            <Settings className="w-5 h-5" />
            {isSidebarOpen && <span>Settings</span>}
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between px-8 backdrop-blur-xl z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-white tracking-tight capitalize">{activeTab.replace('-', ' ')}</h2>
            <div className="h-4 w-[1px] bg-slate-700"></div>
            
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 shadow-inner">
               <button 
                onClick={() => setDeploymentMode('Simulation')}
                className={`px-3 py-1.5 text-[10px] font-extrabold rounded-md transition-all ${deploymentMode === 'Simulation' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
               >
                 VIRTUAL
               </button>
               <button 
                onClick={() => setDeploymentMode('Production')}
                className={`px-3 py-1.5 text-[10px] font-extrabold rounded-md transition-all ${deploymentMode === 'Production' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-slate-300'}`}
               >
                 HARDWARE
               </button>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setAiDrawerOpen(true)}
              className="relative p-2 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all group"
            >
              <MessageSquare className="w-5 h-5 text-blue-400" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-slate-900" />
            </button>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-200 leading-none">Admin Cluster</p>
                <p className="text-[10px] text-slate-500 font-medium">Root Access</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center border border-blue-400/20 shadow-lg">
                <span className="text-sm font-bold text-white">AD</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth">
          {renderContent()}
        </div>

        {/* AI Assistant Drawer */}
        <AiAssistant isOpen={isAiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      </main>
    </div>
  );
};

export default App;
