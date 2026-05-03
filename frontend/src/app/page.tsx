"use client";

import { useState, useEffect } from "react";
import { 
  BarChart3, 
  Globe2, 
  LayoutDashboard, 
  Search, 
  Settings, 
  ShieldCheck, 
  Zap, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Database,
  Cpu,
  ChevronRight
} from "lucide-react";

export default function Home() {
  const [mode, setMode] = useState<"raw" | "ai">("raw");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [commitStatus, setCommitStatus] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

  const handleQuery = async () => {
    if (!query && mode === "ai") return;
    setIsLoading(true);
    setCommitStatus(null);
    try {
      const res = await fetch(`${backendUrl}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query || "policy", mode }),
      });
      const data = await res.json();
      setResults(data);
    } catch (err) {
      setResults({ error: "System Connection Error" });
    }
    setIsLoading(false);
  };

  const handleCommit = async (action: "approve" | "reject") => {
    if (!results || mode !== "ai") return;
    try {
      const res = await fetch(`${backendUrl}/commit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          ai_output: results.ai_analysis,
          action
        }),
      });
      const data = await res.json();
      setCommitStatus(data.message);
    } catch (err) {
      setCommitStatus("Sync failed.");
    }
  };

  useEffect(() => {
    if (mode === "raw" && !results) handleQuery();
  }, [mode]);

  return (
    <div className="flex h-screen overflow-hidden font-inter text-white">
      {/* Sidebar Navigation */}
      <aside className="w-20 lowy-sidebar flex flex-col items-center py-8 gap-10">
        <div className="relative w-12 h-12 lowy-octagon bg-white flex items-center justify-center text-lowy-navy font-bold text-xl">
          F
        </div>
        
        <nav className="flex flex-col gap-8">
          <button onClick={() => setActiveTab("overview")} className={`p-3 rounded-xl transition-colors ${activeTab === "overview" ? "bg-white text-lowy-navy" : "text-lowy-grey hover:text-white"}`}>
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button onClick={() => setActiveTab("map")} className={`p-3 rounded-xl transition-colors ${activeTab === "map" ? "bg-white text-lowy-navy" : "text-lowy-grey hover:text-white"}`}>
            <Globe2 className="w-6 h-6" />
          </button>
          <button onClick={() => setActiveTab("analytics")} className={`p-3 rounded-xl transition-colors ${activeTab === "analytics" ? "bg-white text-lowy-navy" : "text-lowy-grey hover:text-white"}`}>
            <BarChart3 className="w-6 h-6" />
          </button>
          <button onClick={() => setActiveTab("settings")} className={`p-3 rounded-xl transition-colors ${activeTab === "settings" ? "bg-white text-lowy-navy" : "text-lowy-grey hover:text-white"}`}>
            <Settings className="w-6 h-6" />
          </button>
        </nav>
      </aside>

      {/* Main Dashboard Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(circle_at_center,_#1C2637_0%,_#0D1827_100%)] scanline-effect">
        {/* Header Section */}
        <header className="px-10 py-8 border-b border-white/5 flex justify-between items-center bg-lowy-navy/40 backdrop-blur-md">
          <div className="flex flex-col">
            <span className="all-caps-tracking">Adaptive Policy Terminal</span>
            <h1 className="text-3xl font-bold tracking-tight">FRIDAY <span className="text-lowy-cyan font-light">CONSOLE</span></h1>
          </div>
          
          <div className="flex bg-lowy-navy-light/80 p-1 rounded-lg border border-white/5">
            <button 
              onClick={() => setMode("raw")}
              className={`px-6 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${mode === "raw" ? "bg-white text-lowy-navy" : "text-lowy-grey"}`}
            >
              Raw Mode
            </button>
            <button 
              onClick={() => setMode("ai")}
              className={`px-6 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all ${mode === "ai" ? "bg-white text-lowy-navy" : "text-lowy-grey"}`}
            >
              AI Synthesis
            </button>
          </div>
        </header>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto p-10 grid grid-cols-12 gap-10">
          
          {/* Left Column: Input & Controls */}
          <div className="col-span-12 lg:col-span-4 space-y-10">
            {/* Search Card */}
            <div className="lowy-glass p-8 rounded-3xl border border-white/10 shadow-2xl">
              <label className="all-caps-tracking block mb-4">Strategic Directive</label>
              <div className="relative group">
                <Search className="absolute left-4 top-4 w-5 h-5 text-lowy-grey group-focus-within:text-lowy-cyan transition-colors" />
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Query global policy datasets..."
                  className="w-full bg-lowy-navy/60 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:border-lowy-cyan/50 focus:ring-1 focus:ring-lowy-cyan/50 transition-all h-32 resize-none"
                />
              </div>
              <button
                onClick={handleQuery}
                disabled={isLoading}
                className="w-full mt-6 bg-lowy-cyan text-lowy-navy py-4 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-white transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,180,216,0.3)]"
              >
                {isLoading ? <Cpu className="w-4 h-4 animate-spin" /> : <>Initiate Search</>}
              </button>
            </div>

            {/* Quick Status */}
            <div className="grid grid-cols-2 gap-6">
              <div className="lowy-glass p-6 rounded-2xl border border-white/5">
                <span className="all-caps-tracking text-[10px]">Database</span>
                <div className="text-xl font-bold flex items-center gap-2 mt-1">
                  <Database className="w-4 h-4 text-lowy-cyan" /> Online
                </div>
              </div>
              <div className="lowy-glass p-6 rounded-2xl border border-white/5">
                <span className="all-caps-tracking text-[10px]">System Latency</span>
                <div className="text-xl font-bold flex items-center gap-2 mt-1">
                  <Zap className="w-4 h-4 text-lowy-purple" /> 14ms
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Output Display */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-10">
            <div className="lowy-glass rounded-3xl border border-white/10 shadow-2xl flex-1 flex flex-col overflow-hidden">
              <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white/5">
                <h3 className="all-caps-tracking flex items-center gap-2">
                  {mode === "raw" ? <Database className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4 text-lowy-cyan" />}
                  {mode === "raw" ? "Primary Intelligence Stream" : "Synthesized Advisory"}
                </h3>
                {results && <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30 uppercase font-bold tracking-tighter">Verified Stream</span>}
              </div>

              <div className="p-8 overflow-y-auto flex-1 min-h-[400px]">
                {isLoading ? (
                  <div className="h-full flex flex-col items-center justify-center gap-6">
                    <div className="w-16 h-16 border-t-2 border-lowy-cyan rounded-full animate-spin"></div>
                    <p className="all-caps-tracking animate-pulse">Aggregating global datasets...</p>
                  </div>
                ) : !results ? (
                  <div className="h-full flex items-center justify-center text-lowy-grey/30 italic text-lg">
                    Awaiting operational input...
                  </div>
                ) : mode === "raw" && results.data ? (
                  <div className="space-y-8">
                    {results.data.map((item: any, idx: number) => (
                      <div key={idx} className="lowy-card p-6 rounded-2xl bg-white/5 group">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="text-lg font-bold group-hover:text-lowy-cyan transition-colors">{item.title}</h4>
                          <ChevronRight className="w-5 h-5 text-lowy-grey opacity-0 group-hover:opacity-100 transition-all" />
                        </div>
                        <p className="text-lowy-grey text-sm leading-relaxed mb-4 line-clamp-3">{item.body}</p>
                        <a href={item.url} target="_blank" rel="noreferrer" className="text-[10px] font-bold uppercase tracking-widest text-lowy-cyan flex items-center gap-1 hover:underline">
                          Access Original Archive <ChevronRight className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : mode === "ai" && results.ai_analysis ? (
                  <div className="space-y-10 animate-in fade-in duration-700">
                    <div className="prose prose-invert max-w-none">
                      <p className="text-xl text-white/90 font-light leading-relaxed whitespace-pre-wrap">
                        {results.ai_analysis}
                      </p>
                    </div>

                    {results.sources_used && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {results.sources_used.map((src: any, idx: number) => (
                          <div key={idx} className="bg-white/5 border border-white/5 p-4 rounded-xl flex items-center gap-3">
                            <div className="w-8 h-8 lowy-octagon bg-lowy-cyan/20 flex items-center justify-center text-lowy-cyan">
                              <ShieldCheck className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-medium text-white/70 truncate">{src.title}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Commit Control Bar */}
              {mode === "ai" && results?.ai_analysis && (
                <div className="px-8 py-6 bg-white/5 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-lowy-purple" />
                    <p className="text-xs text-lowy-grey max-w-xs">Audit Required: Approve to integrate into Global Knowledge Graph.</p>
                  </div>
                  <div className="flex gap-4 w-full sm:w-auto">
                    <button onClick={() => handleCommit("reject")} className="flex-1 sm:flex-none px-8 py-3 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all">
                      Discard
                    </button>
                    <button onClick={() => handleCommit("approve")} className="flex-1 sm:flex-none px-8 py-3 rounded-xl bg-white text-lowy-navy text-xs font-bold uppercase tracking-widest hover:bg-lowy-cyan hover:text-white transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                      Approve & Synchronize
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {commitStatus && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-3 animate-in slide-in-from-bottom duration-500">
                <CheckCircle2 className="w-4 h-4" /> {commitStatus}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
