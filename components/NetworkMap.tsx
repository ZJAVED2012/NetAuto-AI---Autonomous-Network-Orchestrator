
import React, { useState } from 'react';
import { MapPin, Search, Loader2, Globe, ExternalLink, Map as MapIcon, Landmark } from 'lucide-react';
import { gemini } from '../services/geminiService';
import { GroundingChunk } from '../types';

const NetworkMap: React.FC = () => {
  const [location, setLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<{ text: string, grounding: GroundingChunk[] } | null>(null);

  const handleSearch = async () => {
    if (!location.trim()) return;
    setIsSearching(true);
    try {
      const data = await gemini.findDataCenters(location);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] -z-0" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-emerald-600/10 text-emerald-400 rounded-2xl border border-emerald-600/20">
              <MapPin className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Geo Infrastructure Mapping</h2>
              <p className="text-sm text-slate-500 font-medium italic">Locate critical IXPs, data centers, and carrier-neutral facilities globally.</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 relative">
              <MapIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="text" 
                value={location}
                onChange={e => setLocation(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Enter city, country, or coordinate..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-white focus:outline-none focus:border-blue-600 transition-all font-medium"
              />
            </div>
            <button 
              onClick={handleSearch}
              disabled={isSearching || !location.trim()}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-2xl font-bold text-white transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
            >
              {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              {isSearching ? 'Mapping...' : 'Search Location'}
            </button>
          </div>
        </div>
      </div>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <Landmark className="w-5 h-5 text-emerald-500" />
              <h3 className="text-sm font-extrabold uppercase tracking-widest">Regional Report</h3>
            </div>
            <div className="text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">
              {results.text}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest pl-2">Verified Infrastructure Links</h3>
            <div className="space-y-4">
              {results.grounding.length > 0 ? results.grounding.map((chunk, i) => chunk.maps && (
                <a 
                  key={i} 
                  href={chunk.maps.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:border-emerald-500/30 hover:bg-slate-800/50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-white group-hover:text-emerald-400 transition-colors">{chunk.maps.title}</h4>
                    <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-emerald-500" />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    <Globe className="w-3 h-3" />
                    Google Maps Grounded
                  </div>
                </a>
              )) : (
                <div className="bg-slate-900/50 border border-slate-800 p-8 rounded-2xl text-center">
                  <p className="text-xs text-slate-500 italic">No specific location tags returned for this query.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkMap;
