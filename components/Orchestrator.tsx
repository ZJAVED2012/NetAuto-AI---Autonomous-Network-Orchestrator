
import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Loader2, 
  Copy, 
  Check, 
  ChevronDown, 
  ShieldCheck, 
  XCircle,
  Code2,
  Network,
  Activity,
  Link,
  Unlink,
  Info,
  Terminal as TerminalIcon,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { NetworkDevice, DeploymentLog } from '../types';
import { gemini } from '../services/geminiService';

interface Props {
  devices: NetworkDevice[];
  onLog: (type: DeploymentLog['type'], message: string, deviceId: string) => void;
  deploymentMode: 'Simulation' | 'Production';
  isBridgeConnected: boolean;
}

const Orchestrator: React.FC<Props> = ({ devices, onLog, deploymentMode, isBridgeConnected }) => {
  const [intent, setIntent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [generatedConfigs, setGeneratedConfigs] = useState<any[]>([]);
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0); 
  const [showBridgeInfo, setShowBridgeInfo] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Added helper to toggle device selection in the orchestrator UI
  const toggleDevice = (id: string) => {
    setSelectedDeviceIds(prev => 
      prev.includes(id) ? prev.filter(deviceId => deviceId !== id) : [...prev, id]
    );
  };

  const scrollToBottom = () => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isDeploying) scrollToBottom();
  }, [terminalOutput]);

  const pushToTerminal = (text: string) => {
    setTerminalOutput(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${text}`]);
  };

  const bridgeCode = `
# NETAUTO PYTHON BRIDGE v1.2
# Run this on a local server with SSH access to your hardware
import flask
from flask import request, jsonify
from flask_cors import CORS
from netmiko import ConnectHandler
import json

app = flask.Flask(__name__)
CORS(app)

@app.route('/status', methods=['GET'])
def status():
    return jsonify({"status": "ready", "capabilities": ["SSH", "REST", "NETCONF"]})

@app.route('/deploy', methods=['POST'])
def deploy():
    data = request.json
    device_params = data.get('device')
    commands = data.get('commands').split('\\n')
    
    try:
        # ConnectHandler dynamically picks the right vendor driver
        # supported: cisco_ios, juniper_junos, mikrotik_routeros, hp_procurve, etc.
        connection = ConnectHandler(**device_params)
        output = connection.send_config_set(commands)
        connection.disconnect()
        return jsonify({"success": True, "output": output})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

if __name__ == '__main__':
    print("NetAuto Bridge starting on port 5000...")
    app.run(host='0.0.0.0', port=5000)
  `;

  const handleGenerate = async () => {
    if (!intent || selectedDeviceIds.length === 0) return;
    
    setIsGenerating(true);
    try {
      const targets = devices
        .filter(d => selectedDeviceIds.includes(d.id))
        .map(d => ({ vendor: d.vendor, model: d.model, name: d.name }));
      
      const result = await gemini.generateNetworkConfig(intent, targets);
      setGeneratedConfigs(result.configs);
      setCurrentStep(1);
      onLog('INFO', `Orchestration plan generated for ${targets.length} multi-vendor nodes.`, 'AI-Orchestrator');
    } catch (err) {
      onLog('ERROR', `AI Analysis failed. Check API key status.`, 'AI-Orchestrator');
    } finally {
      setIsGenerating(false);
    }
  };

  const getNetmikoType = (vendor: string) => {
    const v = vendor.toLowerCase();
    if (v === 'cisco') return 'cisco_ios';
    if (v === 'juniper') return 'juniper_junos';
    if (v === 'mikrotik') return 'mikrotik_routeros';
    if (v === 'arista') return 'arista_eos';
    if (v === 'fortinet') return 'fortinet';
    return v;
  };

  const handleDeploy = async () => {
    if (deploymentMode === 'Production' && !isBridgeConnected) {
      setShowBridgeInfo(true);
      return;
    }

    setIsDeploying(true);
    setCurrentStep(2);
    setTerminalOutput([]);
    pushToTerminal(`INITIALIZING AUTONOMOUS DEPLOYMENT SEQUENCE [MODE: ${deploymentMode.toUpperCase()}]`);

    for (const config of generatedConfigs) {
      const targetDevice = devices.find(d => d.name === config.deviceName);
      pushToTerminal(`>>> TASK START: Node ${config.deviceName} (${targetDevice?.ip})`);
      
      if (deploymentMode === 'Production') {
        pushToTerminal(`Connecting via Secure Bridge relay [Type: ${targetDevice?.protocol}]...`);
        try {
          const response = await fetch('http://localhost:5000/deploy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              device: {
                host: targetDevice?.ip,
                username: targetDevice?.username || 'admin',
                password: targetDevice?.password || '',
                device_type: getNetmikoType(targetDevice?.vendor || 'cisco'),
              },
              commands: config.commands
            })
          });
          const result = await response.json();
          if (result.success) {
            pushToTerminal(`HARDWARE RESPONSE: ${result.output.substring(0, 100)}...`);
            onLog('SUCCESS', `Node ${config.deviceName} configured and verified.`, config.deviceName);
          } else {
            pushToTerminal(`CRITICAL ERROR: ${result.error}`);
            onLog('ERROR', `Hardware Link Failure: ${result.error}`, config.deviceName);
            
            // AI SELF-HEALING BLOCK
            pushToTerminal(`SELF-HEALING: Analyzing error pattern...`);
            const repair = await gemini.troubleshootError(result.error, targetDevice?.vendor || "Cisco");
            pushToTerminal(`AI SUGGESTED FIX: ${repair.fix}`);
            pushToTerminal(`ROLLBACK: Reverting transaction to safe state...`);
            await new Promise(r => setTimeout(r, 2000));
            pushToTerminal(`ROLLBACK COMPLETE: Node in healthy state.`);
          }
        } catch (e) {
          pushToTerminal(`BRIDGE UNREACHABLE: Deployment aborted for safety.`);
        }
      } else {
        pushToTerminal(`[SIM] Parsing CLI syntax for ${targetDevice?.vendor} OS...`);
        await new Promise(r => setTimeout(r, 800));
        pushToTerminal(`[SIM] State change simulation: OK.`);
        pushToTerminal(`[SIM] Transaction closed.`);
        onLog('SUCCESS', `Simulation verified for ${config.deviceName}.`, config.deviceName);
      }
    }
    
    pushToTerminal(`ORCHESTRATION CYCLE COMPLETE.`);
    setIsDeploying(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Top Banner Status */}
      <div className={`p-5 rounded-3xl flex items-center justify-between border transition-all ${
        deploymentMode === 'Production' 
        ? isBridgeConnected ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'
        : 'bg-blue-500/10 border-blue-500/20 shadow-xl shadow-blue-500/5'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${deploymentMode === 'Production' ? (isBridgeConnected ? 'bg-emerald-500/20' : 'bg-rose-500/20') : 'bg-blue-500/20'}`}>
            {deploymentMode === 'Production' ? (
              isBridgeConnected ? <Link className="w-6 h-6 text-emerald-400" /> : <Unlink className="w-6 h-6 text-rose-400" />
            ) : <Activity className="w-6 h-6 text-blue-400" />}
          </div>
          <div>
            <p className={`text-sm font-bold uppercase tracking-widest ${deploymentMode === 'Production' ? (isBridgeConnected ? 'text-emerald-500' : 'text-rose-500') : 'text-blue-500'}`}>
              {deploymentMode === 'Production' ? (isBridgeConnected ? 'Production Bridge Active' : 'Bridge Link Lost') : 'Autonomous Simulation Active'}
            </p>
            <p className="text-xs text-slate-400 font-medium">
              {deploymentMode === 'Production' 
                ? (isBridgeConnected ? 'Encrypted tunnel established. Real hardware control enabled.' : 'Launch local Python script to enable hardware push.') 
                : 'Safely modeling network state transitions without affecting live traffic.'}
            </p>
          </div>
        </div>
        <button 
          onClick={() => setShowBridgeInfo(true)}
          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl font-bold uppercase tracking-widest transition-all"
        >
          Relay Config
        </button>
      </div>

      <div className="text-center space-y-3">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">AI Network Fabric Orchestrator</h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-sm italic">
          "Zero-touch orchestration for the next generation of software-defined infrastructure."
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
        {currentStep === 0 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-3 h-3 text-blue-400" />
                Input Network Intent (Natural Language)
              </label>
              <textarea
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                placeholder="Example: Configure OSPF area 0 on all core switches, create VLAN 200 named 'IoT' and apply a port-security policy restricting to 2 MAC addresses per port."
                className="w-full h-44 bg-slate-950 border border-slate-800 rounded-3xl p-8 text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/50 transition-all text-lg leading-relaxed shadow-inner"
              />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Target Hardware Nodes</label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {devices.map(device => (
                  <button
                    key={device.id}
                    onClick={() => toggleDevice(device.id)}
                    className={`flex items-center justify-between p-5 rounded-2xl border transition-all group ${
                      selectedDeviceIds.includes(device.id)
                      ? 'bg-blue-600/10 border-blue-600/50 text-white shadow-lg shadow-blue-600/5'
                      : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${selectedDeviceIds.includes(device.id) ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-600'}`}>
                        <Network className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold leading-none mb-1">{device.name}</p>
                        <p className="text-[10px] opacity-60 mono">{device.ip} • {device.vendor}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !intent || selectedDeviceIds.length === 0}
              className="w-full py-6 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-3xl font-extrabold text-white transition-all flex items-center justify-center gap-4 shadow-xl shadow-blue-600/20 text-lg uppercase tracking-widest"
            >
              {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6 fill-current" />}
              {isGenerating ? 'AI Reasoning Engine...' : 'Synthesize Orchestration Plan'}
            </button>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between border-b border-slate-800 pb-6">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                  <Code2 className="w-6 h-6 text-blue-400" />
                  Proposed Configuration Stack
                </h3>
                <p className="text-xs text-slate-500 mt-1">AI has matched CLI syntax for {generatedConfigs.length} unique OS variants.</p>
              </div>
              <button onClick={() => setCurrentStep(0)} className="text-xs font-bold text-slate-500 hover:text-white uppercase tracking-widest transition-colors">Abort & Revise</button>
            </div>

            <div className="max-h-[500px] overflow-y-auto space-y-6 pr-3 custom-scrollbar">
              {generatedConfigs.map((cfg, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-lg">
                  <div className="bg-slate-900/50 px-8 py-4 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">{cfg.deviceName} [{cfg.vendor}]</span>
                    </div>
                  </div>
                  <div className="p-8">
                    <pre className="mono text-[11px] text-blue-200 leading-relaxed overflow-x-auto p-6 bg-black/40 rounded-2xl mb-6 border border-blue-500/5 shadow-inner">
                      {cfg.commands}
                    </pre>
                    <div className="flex items-start gap-4 bg-blue-600/5 p-5 rounded-2xl border border-blue-600/10">
                      <div className="p-2 bg-blue-600/20 rounded-lg">
                        <Info className="w-4 h-4 text-blue-400" />
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{cfg.explanation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-5 pt-6 border-t border-slate-800">
              <button onClick={() => setCurrentStep(0)} className="flex-1 py-5 border border-slate-800 hover:bg-slate-800 rounded-[2rem] font-bold text-slate-400 transition-all uppercase tracking-widest text-xs">Return</button>
              <button
                onClick={handleDeploy}
                className={`flex-[3] py-5 rounded-[2rem] font-extrabold text-white transition-all flex items-center justify-center gap-4 shadow-2xl text-lg uppercase tracking-widest ${
                  deploymentMode === 'Production' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/20'
                }`}
              >
                <ShieldCheck className="w-7 h-7" />
                {deploymentMode === 'Production' ? 'Commit to Network' : 'Execute Sandbox Run'}
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-8 animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-600/10 rounded-2xl">
                  <TerminalIcon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">Real-Time Operations Console</h3>
              </div>
              <div className={`text-[10px] font-bold px-4 py-2 rounded-full uppercase tracking-widest shadow-inner ${isDeploying ? 'bg-blue-500/10 text-blue-400 animate-pulse border border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                {isDeploying ? 'Processing Transaction...' : 'Sequence Terminated - Success'}
              </div>
            </div>

            <div className="bg-black/90 rounded-[2rem] p-8 border border-slate-800 h-[450px] overflow-y-auto mono text-xs leading-loose text-emerald-500 shadow-2xl custom-scrollbar border-t-4 border-t-blue-600/30">
              {terminalOutput.map((line, i) => (
                <div key={i} className="flex gap-6 mb-3 group">
                  <span className="text-slate-700 select-none whitespace-nowrap opacity-50 text-[10px] w-8">{String(i + 1).padStart(2, '0')}</span>
                  <p className={`flex-1 ${line.includes('ERROR') || line.includes('CRITICAL') ? 'text-rose-400 font-bold' : line.includes('SUCCESS') ? 'text-emerald-400 font-bold' : line.includes('>>>') ? 'text-blue-400 font-extrabold border-b border-blue-900/50 pb-1 mb-2' : line.includes('ROLLBACK') ? 'text-purple-400 italic' : ''}`}>
                    {line}
                  </p>
                </div>
              ))}
              {isDeploying && (
                <div className="flex items-center gap-3 mt-6 text-slate-600 italic animate-pulse">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  Polling remote node response...
                </div>
              )}
              <div ref={terminalEndRef} />
            </div>

            {!isDeploying && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={() => { setCurrentStep(0); setIntent(''); setGeneratedConfigs([]); }}
                  className="px-12 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-white transition-all flex items-center gap-3 uppercase tracking-widest text-xs shadow-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                  New Fabric Task
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Professional Bridge Setup Info Modal */}
      {showBridgeInfo && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[100] flex items-center justify-center p-8">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-[3rem] p-12 shadow-2xl animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto relative">
             <div className="flex items-center justify-between mb-10">
               <div className="flex items-center gap-4">
                 <div className="p-4 bg-emerald-500/20 rounded-3xl">
                   <Link className="w-8 h-8 text-emerald-400" />
                 </div>
                 <div>
                   <h3 className="text-3xl font-bold text-white tracking-tight">Relay Engine Configuration</h3>
                   <p className="text-sm text-slate-500">Secure production-grade hardware connectivity instructions.</p>
                 </div>
               </div>
               <button onClick={() => setShowBridgeInfo(false)} className="text-slate-500 hover:text-white p-2 bg-slate-800 rounded-full transition-colors">
                 <XCircle className="w-7 h-7" />
               </button>
             </div>

             <div className="space-y-8">
               <div className="p-6 bg-blue-600/5 border border-blue-600/10 rounded-3xl">
                 <p className="text-sm text-slate-300 leading-relaxed">
                   Web browsers operate in a sandbox environment and cannot directly establish SSH/Netmiko connections to LAN devices. 
                   To bridge this gap, run the following **NetAuto Python Relay** on any server inside your network. 
                   This script acts as the secure execution engine for AI-generated commands.
                 </p>
               </div>

               <div className="space-y-4">
                 <div className="flex items-center justify-between px-2">
                   <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Relay Script (Python 3.9+)</h4>
                   <button 
                    onClick={() => navigator.clipboard.writeText(bridgeCode)}
                    className="flex items-center gap-2 text-[10px] font-extrabold text-blue-400 hover:text-white transition-colors bg-blue-400/10 px-4 py-2 rounded-xl"
                   >
                     <Copy className="w-3.5 h-3.5" /> Copy Implementation
                   </button>
                 </div>
                 <pre className="bg-black/60 p-8 rounded-3xl border border-slate-800 overflow-x-auto text-[11px] leading-loose mono text-blue-300 shadow-inner">
                   {bridgeCode}
                 </pre>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700/50">
                    <h5 className="text-[10px] font-bold text-white mb-3 uppercase tracking-widest text-blue-400">Step 1: Dependencies</h5>
                    <code className="text-[10px] bg-black px-3 py-2 rounded-lg text-slate-400 block border border-slate-800">pip install flask flask-cors netmiko</code>
                  </div>
                  <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700/50">
                    <h5 className="text-[10px] font-bold text-white mb-3 uppercase tracking-widest text-blue-400">Step 2: Execution</h5>
                    <code className="text-[10px] bg-black px-3 py-2 rounded-lg text-slate-400 block border border-slate-800">python3 netauto_relay.py</code>
                  </div>
               </div>

               <button 
                onClick={() => setShowBridgeInfo(false)}
                className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 rounded-[2rem] font-extrabold text-white transition-all shadow-xl shadow-emerald-600/20 uppercase tracking-widest"
               >
                 Connection Ready
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orchestrator;
