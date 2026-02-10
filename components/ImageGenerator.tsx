
import React, { useState } from 'react';
import { ImageIcon, Wand2, Loader2, Download, Maximize2, Layers, Monitor, HardDrive } from 'lucide-react';
import { gemini } from '../services/geminiService';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const url = await gemini.generateNetworkVisualization(prompt, size);
      setImageUrl(url);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-blue-600/10 text-blue-400 rounded-2xl border border-blue-600/20">
              <ImageIcon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">AI Design Synthesis</h2>
              <p className="text-sm text-slate-500 font-medium">Generate professional network topologies, data center rack layouts, or architecture diagrams.</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="relative">
              <input 
                type="text" 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="e.g. High-density Cisco Nexus cluster in a modern server room, 3D visualization, hyper-realistic"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-6 pr-20 py-5 text-white focus:outline-none focus:border-blue-600 transition-all font-medium shadow-inner"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <select 
                  value={size}
                  onChange={e => setSize(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-400 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value="1K">1K RES</option>
                  <option value="2K">2K PRO</option>
                  <option value="4K">4K ULTRA</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 rounded-2xl font-extrabold text-white transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 uppercase tracking-widest"
            >
              {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6" />}
              {isGenerating ? 'Synthesizing Design...' : 'Generate Visualization'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 overflow-hidden shadow-2xl min-h-[400px] flex items-center justify-center relative group">
        {imageUrl ? (
          <div className="relative w-full h-full">
            <img src={imageUrl} className="w-full h-auto rounded-2xl shadow-inner border border-white/5" alt="Generated Network Design" />
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => window.open(imageUrl)}
                className="p-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-xl text-white hover:bg-black transition-all"
              >
                <Maximize2 className="w-5 h-5" />
              </button>
              <a 
                href={imageUrl} 
                download="netauto-design.png"
                className="p-3 bg-blue-600 border border-blue-400/20 rounded-xl text-white hover:bg-blue-500 transition-all shadow-xl"
              >
                <Download className="w-5 h-5" />
              </a>
            </div>
          </div>
        ) : isGenerating ? (
          <div className="flex flex-col items-center gap-6 p-20">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-slate-800 rounded-full animate-pulse" />
              <div className="absolute inset-0 border-t-4 border-blue-500 rounded-full animate-spin" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xl font-bold text-white tracking-tight">Processing Pixel Grid</p>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Nano Banana Pro Engine Active</p>
            </div>
          </div>
        ) : (
          <div className="p-20 text-center space-y-4 opacity-30">
            <ImageIcon className="w-20 h-20 mx-auto" />
            <div>
              <p className="text-lg font-bold">Waiting for synthesis request</p>
              <p className="text-sm">Enter a prompt above to generate a network visualization.</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: "High Fidelity", icon: Layers, desc: "Professional architectural standards." },
          { label: "Ultra Resolution", icon: Monitor, desc: "Support for 4K presentation layouts." },
          { label: "Technical Logic", icon: HardDrive, desc: "Focus on port and device accuracy." },
          { label: "Design Ready", icon: Wand2, desc: "Ready for stakeholder presentations." }
        ].map((item, i) => (
          <div key={i} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex flex-col items-center text-center">
            <item.icon className="w-6 h-6 text-slate-500 mb-4" />
            <h4 className="text-sm font-bold text-white mb-1 uppercase tracking-tight">{item.label}</h4>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGenerator;
