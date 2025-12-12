'use client';

import Link from 'next/link';

export default function Hub() {
  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col items-center justify-center p-6">
      
      {/* 1. THE TITLE */}
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-center mb-12 uppercase">
        My Personal Hub
      </h1>

      {/* 2. THE GRID (2 CARDS SIDE-BY-SIDE) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        
        {/* === CARD 1: WORKOUTS === */}
        <Link href="/workout" className="group w-full">
          <div className="relative w-full aspect-square md:aspect-[4/5] bg-[#111] rounded-3xl border border-[#333] hover:border-orange-500 overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_-10px_rgba(249,115,22,0.5)] group-hover:scale-[1.02]">
            
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-80"></div>
            
            {/* Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8 text-center">
              <span className="text-7xl mb-6 group-hover:-translate-y-2 transition-transform duration-300">
                🏋️‍♂️
              </span>
              <h2 className="text-3xl font-bold text-white mb-2 uppercase tracking-wide">Training Center</h2>
              <p className="text-gray-400 text-sm mb-8">Log workouts, track volume & history.</p>
              
              <div className="px-8 py-3 bg-orange-600 text-white font-bold rounded-full text-sm group-hover:bg-orange-500 transition-colors shadow-lg">
                OPEN GYM
              </div>
            </div>
          </div>
        </Link>

        {/* === CARD 2: STUDENT HQ (NEW) === */}
        <Link href="/student" className="group w-full">
          <div className="relative w-full aspect-square md:aspect-[4/5] bg-[#111] rounded-3xl border border-[#333] hover:border-indigo-500 overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_-10px_rgba(99,102,241,0.5)] group-hover:scale-[1.02]">
            
            {/* Background Gradient (Different Color) */}
            <div className="absolute inset-0 bg-gradient-to-bl from-slate-800 to-black opacity-80"></div>
            
            {/* Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-8 text-center">
              <span className="text-7xl mb-6 group-hover:-translate-y-2 transition-transform duration-300">
                🎓
              </span>
              <h2 className="text-3xl font-bold text-white mb-2 uppercase tracking-wide">Student HQ</h2>
              <p className="text-gray-400 text-sm mb-8">Orals, PowerPoints & AI Tools.</p>
              
              <div className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-full text-sm group-hover:bg-indigo-500 transition-colors shadow-lg">
                OPEN TOOLS
              </div>
            </div>
          </div>
        </Link>

      </div>

      <p className="mt-12 text-gray-600 text-xs">
        Systeme Lucas • Version 2.0
      </p>

    </div>
  );
}// Vercel Update Trigger
