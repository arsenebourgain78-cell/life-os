'use client';

import Link from 'next/link';

export default function StudentHQ() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans p-6">
      
      {/* --- HEADER --- */}
      <div className="max-w-4xl mx-auto mb-12 flex justify-between items-center pt-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Student HQ</h1>
          <p className="text-gray-500 text-sm">Your academic command center.</p>
        </div>
        
        {/* EXIT BUTTON */}
        <Link href="/">
          <button className="text-xs font-bold bg-white text-black px-6 py-2 rounded-full hover:bg-gray-200 transition shadow-lg">
            ← BACK TO HOME
          </button>
        </Link>
      </div>

      {/* --- TOOLS GRID --- */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Tool 1: Oral Generator (NOW ACTIVE 🟢) */}
        <Link href="/student/oral-generator" className="group">
          <div className="relative bg-[#111] border border-[#222] rounded-3xl p-8 hover:border-indigo-500/50 transition-all cursor-pointer overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
              <span className="text-4xl">🎤</span>
            </div>
            <h3 className="text-2xl font-bold mb-2 text-indigo-400">Oral Script Generator</h3>
            <p className="text-gray-400 text-sm mb-6">
              Turn rough notes into a perfectly timed speech script with cues.
            </p>
            <button className="w-full py-3 rounded-xl bg-indigo-600/20 text-indigo-400 font-bold text-xs uppercase tracking-wider group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              Open Generator
            </button>
          </div>
        </Link>

        {/* Tool 2: Slide Architect (Still Placeholder ⚪) */}
        <div className="group relative bg-[#111] border border-[#222] rounded-3xl p-8 hover:border-pink-500/50 transition-all cursor-pointer overflow-hidden opacity-50">
          <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
            <span className="text-4xl">📊</span>
          </div>
          <h3 className="text-2xl font-bold mb-2 text-pink-400">Slide Architect</h3>
          <p className="text-gray-400 text-sm mb-6">
            Get the perfect structure for your PowerPoint presentation.
          </p>
          <div className="w-full py-3 rounded-xl bg-pink-900/20 text-pink-400 font-bold text-xs uppercase tracking-wider text-center">
            Coming Soon
          </div>
        </div>

        {/* Tool 3: Super Prompts (ACTIVE 🟢) */}
        <Link href="/student/context-engine" className="md:col-span-2 group">
          <div className="relative bg-[#111] border border-[#222] rounded-3xl p-8 hover:border-emerald-500/50 transition-all cursor-pointer overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
              <span className="text-4xl">⚡</span>
            </div>
            <h3 className="text-2xl font-bold mb-2 text-emerald-400">Master Prompt Engine</h3>
            <p className="text-gray-400 text-sm mb-6">
              Pre-engineered AI prompts to summarize PDFs, roast essays, or explain complex topics.
            </p>
            <button className="w-full py-3 rounded-xl bg-emerald-600/20 text-emerald-400 font-bold text-xs uppercase tracking-wider group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              Access Engine
            </button>
          </div>
        </Link>

      </div>
    </div>
  );
}