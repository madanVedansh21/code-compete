import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCtaClick = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      window.location.href = `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}/auth/google`;
    }
  };

  // Custom Icon Components (No Libraries)
  const TerminalIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-emerald-500">
      <path d="M4 17L10 11L4 5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
      <line x1="12" y1="19" x2="20" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );

  const LightningIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-emerald-500">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );

  const CpuIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-emerald-500">
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="9" y="9" width="6" height="6" fill="currentColor" fillOpacity="0.2" />
      <path d="M9 1L9 4" stroke="currentColor" strokeWidth="2" />
      <path d="M15 1L15 4" stroke="currentColor" strokeWidth="2" />
      <path d="M9 20L9 23" stroke="currentColor" strokeWidth="2" />
      <path d="M15 20L15 23" stroke="currentColor" strokeWidth="2" />
      <path d="M20 9L23 9" stroke="currentColor" strokeWidth="2" />
      <path d="M20 14L23 14" stroke="currentColor" strokeWidth="2" />
      <path d="M1 9L4 9" stroke="currentColor" strokeWidth="2" />
      <path d="M1 14L4 14" stroke="currentColor" strokeWidth="2" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 overflow-x-hidden relative">

      {/* Background Grid with Mask */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-grid-slate-900 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)] opacity-40"></div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 border-b border-slate-800 bg-[#09090b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 bg-emerald-500 rounded-sm shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
            <span className="font-mono font-bold tracking-tight text-xl">CodeCompete_</span>
          </div>

          <div className="flex items-center gap-8">
            <button
              onClick={handleCtaClick}
              className="px-6 py-3 bg-white text-black text-sm font-bold tracking-wide rounded hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(52,211,153,0.5)] transition-all duration-300"
            >
              ENTER ARENA
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-36 pb-24 px-6 max-w-7xl mx-auto relative z-10">

        {/* HERO SECTION */}
        <section className="flex flex-col lg:flex-row gap-20 items-center justify-between min-h-[70vh]">

          {/* Left Content */}
          <div className="flex-1 space-y-10">
            <div className={`space-y-4 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-xs font-mono text-emerald-400 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                SYSTEM ONLINE: v2.4.0
              </div>
              <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tighter leading-[0.95]">
                <span className="text-slate-100">COMPETITIVE</span>
                <span className="block text-slate-600">PROGRAMMING</span>
                <span className="block text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">REDEFINED.</span>
              </h1>
            </div>

            <p className="text-xl text-slate-400 max-w-lg leading-relaxed border-l-2 border-slate-800 pl-6">
              The premium 1v1 protocol for C++ developers.
              Real-time compilation, memory-safe execution environments, and pure Elo-based rankings.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 pt-4">
              <button
                onClick={handleCtaClick}
                className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded border border-emerald-500 bg-transparent px-10 font-medium text-emerald-500 transition-all duration-300 hover:bg-emerald-500 hover:text-black focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                <span className="mr-2 font-mono text-lg font-bold">&gt;</span>
                <span className="font-mono font-bold tracking-wider">INITIATE_DUEL</span>
                <div className="absolute inset-0 -z-10 bg-emerald-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
              </button>
            </div>
          </div>

          {/* Right Visual - Code / Terminal Block */}
          <div className="flex-1 w-full lg:max-w-xl perspective-[2000px]">
            <div className="relative w-full aspect-square md:aspect-video lg:aspect-square bg-[#0c0c0e] border border-slate-800 rounded-lg overflow-hidden shadow-2xl transform transition-transform hover:scale-[1.02] duration-500 group">

              {/* Terminal Header */}
              <div className="h-12 bg-[#09090b] border-b border-slate-800 flex items-center px-4 justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-700/50"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-700/50"></div>
                  <div className="w-3 h-3 rounded-full bg-slate-700/50"></div>
                </div>
                <div className="text-xs font-mono text-slate-500">term — cpp-env — 80x24</div>
              </div>

              {/* Terminal Body */}
              <div className="p-8 font-mono text-sm space-y-5">
                <div className="flex gap-3 text-slate-300">
                  <span className="text-emerald-500">user@arena:~$</span>
                  <span className="typing-effect text-emerald-100">compete search --mode=ranked --lang=cpp</span>
                </div>

                <div className="space-y-2 opacity-90 pl-4 border-l border-slate-800/50">
                  <div className="text-slate-500 italic"># Initializing environment...</div>
                  <div className="text-slate-400">&gt; Allocating container [ns-12]... 12ms</div>
                  <div className="text-slate-400">&gt; Linking STL headers... DONE</div>
                  <div className="text-emerald-500 font-bold mt-2">&gt; MATCH FOUND: "CodeSlayer_99" (1950 Elo)</div>
                </div>

                <div className="mt-10 p-6 border border-emerald-500/20 bg-emerald-950/5 rounded relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-20">
                    <CpuIcon />
                  </div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Session Context</span>
                    <span className="text-xs text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 animate-pulse">LIVE</span>
                  </div>
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <div className="text-slate-500 text-xs mb-1 font-semibold uppercase">Compiler</div>
                      <div className="text-slate-200 font-bold tracking-wide">GCC 11.2 (C++20)</div>
                    </div>
                    <div>
                      <div className="text-slate-500 text-xs mb-1 font-semibold uppercase">Constraints</div>
                      <div className="text-slate-200 font-bold tracking-wide">2.0s / 256MB</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 items-center text-slate-600 text-xs">
                  <span>Waiting for handshake...</span>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* METRICS STRIP */}
        <section className="py-24 border-y border-slate-800/50 my-24 bg-[#09090b]/50 backdrop-blur-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {[
              { label: "Active Compilers", value: "CXX_20" },
              { label: "Avg Execution Time", value: "45ms" },
              { label: "Test Cases Run", value: "2.4M+" },
              { label: "Uptime", value: "99.99%" }
            ].map((stat, i) => (
              <div key={i} className="text-center md:text-left group cursor-default">
                <h3 className="text-4xl font-mono font-bold text-slate-200 mb-2 group-hover:text-emerald-400 transition-colors duration-300">{stat.value}</h3>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold group-hover:text-emerald-500/50 transition-colors duration-300">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>


        {/* FEATURE GRID */}
        <section className="py-12">
          <div className="mb-20 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold">Built for <span className="text-emerald-500">Performance.</span></h2>
            <p className="text-slate-400 max-w-2xl text-lg">
              No bloat. No plugins. Just a highly optimized C++ environment designed for competitive programming excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[320px]">

            {/* Card 1: IDE */}
            <div className="md:col-span-2 bg-[#0c0c0e] border border-slate-800 p-10 flex flex-col justify-between group hover:border-emerald-500/30 hover:bg-[#0e0e11] transition-all duration-500 rounded relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/10 transition-colors duration-500"></div>

              <div className="flex justify-between items-start relative z-10">
                <div className="p-3 bg-[#18181b] border border-slate-700 rounded-lg group-hover:border-emerald-500/50 transition-colors">
                  <TerminalIcon />
                </div>
                <span className="font-mono text-xs text-slate-600 group-hover:text-emerald-500 transition-colors">01</span>
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-white mb-3">Professional-Grade Editor</h3>
                <p className="text-slate-400 leading-relaxed max-w-md">
                  Powered by Monaco. Features intelligent C++ autocompletion, syntax highlighting,
                  and error detection. Write clean code, faster.
                </p>
              </div>
            </div>

            {/* Card 2: Latency */}
            <div className="bg-[#0c0c0e] border border-slate-800 p-10 flex flex-col justify-between group hover:border-emerald-500/30 hover:bg-[#0e0e11] transition-all duration-500 rounded relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <div className="p-3 bg-[#18181b] border border-slate-700 rounded-lg group-hover:border-emerald-500/50 transition-colors">
                  <LightningIcon />
                </div>
                <span className="font-mono text-xs text-slate-600 group-hover:text-emerald-500 transition-colors">02</span>
              </div>
              <div className="relative z-10">
                <div className="absolute -top-12 right-0 font-mono text-5xl font-bold text-slate-800/50 group-hover:text-emerald-500/10 transition-colors">MS</div>
                <h3 className="text-2xl font-bold text-white mb-3">Zero Latency</h3>
                <p className="text-slate-400 leading-relaxed">
                  Direct WebSocket relay ensures instant state synchronization between duelists.
                </p>
              </div>
            </div>

            {/* Card 3: Analysis */}
            <div className="bg-[#0c0c0e] border border-slate-800 p-10 flex flex-col justify-between group hover:border-emerald-500/30 hover:bg-[#0e0e11] transition-all duration-500 rounded relative overflow-hidden">
              <div className="flex justify-between items-start relative z-10">
                <div className="p-3 bg-[#18181b] border border-slate-700 rounded-lg group-hover:border-emerald-500/50 transition-colors">
                  <CpuIcon />
                </div>
                <span className="font-mono text-xs text-slate-600 group-hover:text-emerald-500 transition-colors">03</span>
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-white mb-3">Runtime Analysis</h3>
                <p className="text-slate-400 leading-relaxed">
                  Detailed execution metrics. Memory usage tracking. Test case validation.
                  Know exactly why your solution passed or failed.
                </p>
              </div>
            </div>

            {/* Card 4: Elo */}
            <div className="md:col-span-2 bg-[#0c0c0e] border border-slate-800 p-10 flex items-center justify-between group hover:border-emerald-500/30 hover:bg-[#0e0e11] transition-all duration-500 rounded relative overflow-hidden">
              <div className="max-w-md relative z-10">
                <h3 className="text-2xl font-bold text-white mb-3">Elo Rating System</h3>
                <p className="text-slate-400 leading-relaxed">
                  A completely fair, math-based ranking system.
                  Match against opponents of equal skill. Climb the global leaderboard.
                </p>
              </div>
              <div className="hidden md:flex gap-1.5 items-end h-full py-8 opacity-50 group-hover:opacity-100 transition-opacity duration-500">
                <div className="w-3 bg-slate-800 h-[40%] rounded-t-sm group-hover:bg-slate-700 transition-colors"></div>
                <div className="w-3 bg-slate-800 h-[60%] rounded-t-sm group-hover:bg-slate-700 transition-colors"></div>
                <div className="w-3 bg-slate-800 h-[30%] rounded-t-sm group-hover:bg-slate-700 transition-colors"></div>
                <div className="w-3 bg-emerald-700 h-[80%] rounded-t-sm group-hover:bg-emerald-600 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.2)]"></div>
                <div className="w-3 bg-emerald-500 h-[100%] rounded-t-sm shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
              </div>
            </div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-32 text-center relative">
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent pointer-events-none"></div>
          <h2 className="text-4xl md:text-6xl font-bold mb-10 tracking-tight">Ready to compile?</h2>
          <button
            onClick={handleCtaClick}
            className="px-12 py-6 bg-white text-black font-bold text-xl tracking-wide rounded hover:bg-emerald-400 hover:scale-105 transition-all duration-300 shadow-2xl"
          >
            START MATCHING
          </button>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-[#0c0c0e] py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-slate-600 text-sm font-mono">
            © 2026 CodeCompete Inc. All rights reserved.
          </div>
          <div className="flex gap-8 text-sm font-medium text-slate-500">
            <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-500 transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
