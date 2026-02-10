
import React, { useState, useRef } from 'react';
import { Upload, Eye, Loader2, AlertCircle, Sparkles, ImageIcon, Search } from 'lucide-react';
import { gemini } from '../services/geminiService';
import { DeploymentLog } from '../types';

interface Props {
  onLog: (type: DeploymentLog['type'], message: string, deviceId: string) => void;
}

const VisualAnalyzer: React.FC<Props> = ({ onLog }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const base64 = readerEvent.target?.result as string;
        setImage(base64);
        setAnalysis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const base64Data = image.split(',')[1];
      const result = await gemini.analyzeNetworkImage(base64Data, "Analyze this network-related image. Identify hardware components, cable management issues, topology structure, or any potential configuration risks visible.");
      setAnalysis(result || "Could not complete analysis.");
      onLog('INFO', "AI Vision analysis complete for uploaded image.", "Vision-AI");
    } catch (err) {
      onLog('ERROR', "Visual analysis failed.", "Vision-AI");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-purple-600/10 text-purple-400 rounded-2xl border border-purple-600/20">
            <Eye className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">Network Vision AI</h2>
            <p className="text-sm text-slate-500 font-medium">Upload photos of racks, patch panels, or network diagrams for deep AI analysis.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative h-80 bg-slate-950 border-2 border-dashed border-slate-800 rounded-3xl overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-blue-600 transition-all"
            >
              {image ? (
                <>
                  <img src={image} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-xl">Change Image</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 text-slate-600">
                  <div className="p-4 bg-slate-900 rounded-2xl">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-400">Click to Upload</p>
                    <p className="text-xs">Supports JPG, PNG (Max 5MB)</p>
                  </div>
                </div>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            
            <button
              onClick={runAnalysis}
              disabled={!image || isAnalyzing}
              className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-2xl font-extrabold text-white transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 uppercase tracking-widest"
            >
              {isAnalyzing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
              {isAnalyzing ? 'Analyzing Hardware...' : 'Execute AI Vision Scan'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 flex flex-col min-h-[320px]">
            <div className="flex items-center gap-3 mb-6">
              <Search className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-widest">Analysis Report</h3>
            </div>
            
            {analysis ? (
              <div className="flex-1 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap animate-in fade-in slide-in-from-top-2">
                {analysis}
              </div>
            ) : isAnalyzing ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-4 opacity-50">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest animate-pulse">Scanning Pixels...</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                <AlertCircle className="w-12 h-12 mb-4" />
                <p className="text-xs font-bold uppercase tracking-widest">No Active Scan</p>
                <p className="text-[10px] mt-1">Upload an image and run the scan to see results.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: ImageIcon, title: "Rack Analysis", desc: "Identifies hardware models, port status, and cabling quality." },
          { icon: Search, title: "Fault Detection", desc: "Visually detects disconnected fibers or LED error states." },
          { icon: Sparkles, title: "Logic Mapping", desc: "Converts diagram photos into logical configuration intent." }
        ].map((item, i) => (
          <div key={i} className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl hover:bg-slate-900 transition-all group">
            <item.icon className="w-6 h-6 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
            <h4 className="font-bold text-white mb-1">{item.title}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VisualAnalyzer;
