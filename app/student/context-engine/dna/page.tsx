'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// --- PRESETS ---
const TONE_OPTIONS = [
  "Direct & Professional (Consulting style)",
  "Academic & Formal (Research style)",
  "Persuasive & Bold (Sales style)",
  "Casual & Witty (Blog style)",
  "Concise & Minimalist (Executive style)",
  "Empathetic & Soft (HR/Support style)",
  "Technical & Dry (Engineering style)",
  "Storytelling & Narrative (Creative style)"
];

const FORMAT_OPTIONS = [
  "Markdown (Obsidian/Notion)",
  "Bullet Points (Executive Summary)",
  "Google Apps Script (Slides Automation)",
  "VBA Macro (PowerPoint Automation)",
  "JSON (Structured Data)",
  "HTML/CSS (Web Components)",
  "LaTeX (Academic Papers)",
  "Plain Text (Email safe)"
];

const AI_BLACKLIST = [
  "delve", "tapestry", "realm", "unleash", "unlock", "elevate", "game-changer", 
  "revolutionary", "landscape", "foster", "harness", "leveraging", "navigating",
  "testament", "myriad", "underscore", "paramount", "pivotal", "nuanced"
].join(", ");

// Reusable Custom Dropdown Component to fix the design issue
const CustomSelect = ({ label, value, onChange, options }: any) => (
  <div>
    <label className="text-[10px] uppercase text-gray-600 font-bold block mb-1">{label}</label>
    <div className="relative">
      <select 
        className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none appearance-none text-white cursor-pointer"
        value={value} 
        onChange={onChange}
      >
        {options.map((opt: string) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      {/* Custom Chevron Arrow to replace the ugly default one */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>
    </div>
  </div>
);

export default function DNASettings() {
  const router = useRouter();
  const [dna, setDNA] = useState({
    level: '',
    language: 'English',
    os: 'Mac (Cmd)',
    formatting: 'Markdown (Obsidian/Notion)',
    tone: 'Direct & Professional (Consulting style)',
    forbiddenWords: '',
    weaknesses: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('geminiContextDNA');
    if (saved) setDNA(JSON.parse(saved));
  }, []);

  const saveAndExit = () => {
    localStorage.setItem('geminiContextDNA', JSON.stringify(dna));
    router.push('/student/context-engine');
  };

  const addAIBlacklist = () => {
    setDNA(prev => ({ ...prev, forbiddenWords: AI_BLACKLIST }));
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans p-6 md:p-12 flex justify-center">
      <div className="w-full max-w-2xl">
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-emerald-500 flex items-center gap-2">
            <span>🧬</span> Edit Personal DNA
          </h1>
          <button onClick={saveAndExit} className="text-sm font-bold bg-white text-black px-6 py-2 rounded-full hover:bg-gray-200 transition">
            Save & Exit
          </button>
        </div>

        <div className="space-y-6">
          
          {/* SECTION 1: IDENTITY */}
          <div className="bg-[#111] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">1. Identity & Stack</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="text-[10px] uppercase text-gray-600 font-bold block mb-1">Level / Role</label>
                <input className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none text-white placeholder-gray-600" 
                  placeholder="e.g. First year student at Edhec"
                  value={dna.level} onChange={e => setDNA({...dna, level: e.target.value})} />
              </div>

              <CustomSelect 
                label="Primary Language" 
                value={dna.language} 
                onChange={(e: any) => setDNA({...dna, language: e.target.value})}
                options={["English", "French", "Spanish", "German"]}
              />

              <CustomSelect 
                label="Operating System" 
                value={dna.os} 
                onChange={(e: any) => setDNA({...dna, os: e.target.value})}
                options={["Mac (Cmd)", "Windows (Ctrl)"]}
              />
              
              <CustomSelect 
                label="Preferred Format" 
                value={dna.formatting} 
                onChange={(e: any) => setDNA({...dna, formatting: e.target.value})}
                options={FORMAT_OPTIONS}
              />
            </div>
          </div>

          {/* SECTION 2: VOICE */}
          <div className="bg-[#111] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">2. Voice & Style</h2>
            <div className="space-y-4">
              
              <CustomSelect 
                label="Tone" 
                value={dna.tone} 
                onChange={(e: any) => setDNA({...dna, tone: e.target.value})}
                options={TONE_OPTIONS}
              />

              <div>
                <div className="flex justify-between items-end mb-1">
                    <label className="text-[10px] uppercase text-gray-600 font-bold">Forbidden Words</label>
                    <button 
                        onClick={addAIBlacklist}
                        className="text-[9px] bg-red-900/30 text-red-400 border border-red-900 px-2 py-1 rounded hover:bg-red-900/50 transition font-bold"
                    >
                        + BLOCK ALL "AI WORDS"
                    </button>
                </div>
                <textarea className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none h-20 resize-none leading-relaxed text-gray-400 placeholder-gray-700" 
                  placeholder="Words the AI should never use..."
                  value={dna.forbiddenWords} onChange={e => setDNA({...dna, forbiddenWords: e.target.value})} />
              </div>
            </div>
          </div>

          {/* SECTION 3: WEAKNESSES */}
          <div className="bg-[#111] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">3. My Weaknesses (AI Coach)</h2>
            <textarea className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-emerald-500 outline-none h-24 resize-none text-white placeholder-gray-600"
              placeholder="e.g. I am too wordy. I struggle with introductions. My grammar is weak."
              value={dna.weaknesses} onChange={e => setDNA({...dna, weaknesses: e.target.value})} />
          </div>

        </div>
      </div>
    </div>
  );
}