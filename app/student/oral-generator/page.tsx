'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import * as pdfjsLib from 'pdfjs-dist';

export default function OralGenerator() {
  const [activeTab, setActiveTab] = useState<'generate' | 'editor' | 'teleprompter'>('generate');
  
  // Generator State
  const [genTopic, setGenTopic] = useState('');
  const [genTime, setGenTime] = useState(5); 
  const [genTone, setGenTone] = useState('Persuasive');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Editor & Teleprompter State
  const [script, setScript] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [estTime, setEstTime] = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState(2);
  const [isScrolling, setIsScrolling] = useState(false);
  const teleprompterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }, []);

  // LOGIC
  useEffect(() => {
    const words = script.trim().split(/\s+/).length;
    setWordCount(script ? words : 0);
    setEstTime(Math.ceil(words / 130)); 
  }, [script]);

  useEffect(() => {
    let interval: any;
    if (isScrolling && activeTab === 'teleprompter') {
      interval = setInterval(() => {
        if (teleprompterRef.current) teleprompterRef.current.scrollTop += scrollSpeed;
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isScrolling, scrollSpeed, activeTab]);

  // SMART FILE UPLOAD
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoadingFile(true);
    try {
      let extractedText = "";

      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          extractedText += textContent.items.map((item: any) => item.str).join(" ") + "\n";
        }
      } else {
        extractedText = await file.text();
      }
      setGenTopic(prev => prev + `\n\n--- FILE: ${file.name} ---\n${extractedText}`);
    } catch (err) {
      alert("Could not read PDF. Ensure it is not password protected.");
    } finally {
      setIsLoadingFile(false);
    }
  };

  const compilePrompt = () => {
    const prompt = `
I need a spoken-word script for an oral presentation.
**Topic/Notes:** ${genTopic}
**Target Duration:** ${genTime} minutes.
**Tone:** ${genTone}.

**Requirements:**
1. Conversational style (short sentences).
2. Insert [SLIDE CLICK] markers.
3. Insert [PAUSE] markers.
4. Bold key words.
5. Provide raw script only.
    `.trim();
    setGeneratedPrompt(prompt);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const insertCue = (cue: string) => {
    setScript(prev => prev + `\n\n[${cue}] `);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans flex flex-col h-screen overflow-hidden">
      
      {/* HEADER */}
      <div className="flex justify-between items-center p-6 border-b border-gray-800 bg-[#111]">
        <div className="flex items-center gap-4">
           <h1 className="text-xl font-bold tracking-tight text-indigo-400 flex items-center gap-2">
             <span>🎤</span> Oral Command Center
           </h1>
           <div className="flex bg-black rounded-lg p-1 border border-gray-800 ml-8">
              <button onClick={() => setActiveTab('generate')} className={`px-4 py-1.5 text-xs font-bold rounded transition ${activeTab === 'generate' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-white'}`}>1. BUILDER</button>
              <button onClick={() => setActiveTab('editor')} className={`px-4 py-1.5 text-xs font-bold rounded transition ${activeTab === 'editor' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-white'}`}>2. EDITOR</button>
              <button onClick={() => setActiveTab('teleprompter')} className={`px-4 py-1.5 text-xs font-bold rounded transition ${activeTab === 'teleprompter' ? 'bg-red-600 text-white animate-pulse' : 'text-gray-500 hover:text-white'}`}>3. PRESENT</button>
           </div>
        </div>
        <Link href="/student">
          <button className="text-xs font-bold border border-gray-700 hover:bg-gray-800 px-4 py-2 rounded-full transition text-gray-400">EXIT</button>
        </Link>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {/* VIEW 1: GENERATOR */}
        {activeTab === 'generate' && (
          <div className="h-full overflow-y-auto p-8 max-w-4xl mx-auto">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="bg-[#111] p-6 rounded-2xl border border-gray-800">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Presentation Notes</h2>
                        <button 
                            onClick={() => fileInputRef.current?.click()} 
                            disabled={isLoadingFile}
                            className="text-[10px] bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded text-white flex items-center gap-1 transition"
                        >
                            {isLoadingFile ? '⏳...' : '📎 Load PDF'}
                        </button>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.md,.pdf" onChange={handleFileUpload} />
                      </div>
                      <div className="space-y-4">
                        <textarea className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-indigo-500 outline-none h-32 resize-none" 
                             placeholder="Paste notes or load a PDF..." value={genTopic} onChange={e => setGenTopic(e.target.value)} />
                        {/* ... Rest of the UI is the same ... */}
                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Duration (Min)</label>
                              <input type="number" className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-indigo-500 outline-none" 
                                 value={genTime} onChange={e => setGenTime(Number(e.target.value))} />
                           </div>
                           <div>
                              <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Tone</label>
                              <select className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm focus:border-indigo-500 outline-none"
                                 value={genTone} onChange={e => setGenTone(e.target.value)}>
                                 <option>Persuasive (TED Talk)</option>
                                 <option>Academic (Defense)</option>
                                 <option>Casual (Storytelling)</option>
                              </select>
                           </div>
                        </div>
                        <button onClick={compilePrompt} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition">GENERATE PROMPT</button>
                      </div>
                   </div>
                </div>

                <div className="flex flex-col h-full">
                   <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl flex-1 flex flex-col overflow-hidden">
                      <div className="px-4 py-3 bg-[#111] border-b border-gray-800 flex justify-between items-center">
                         <span className="text-[10px] font-mono text-indigo-400 font-bold">AI_INSTRUCTION_SET</span>
                         {generatedPrompt && <button onClick={copyPrompt} className="text-[10px] font-bold bg-gray-800 px-3 py-1 rounded hover:bg-white hover:text-black transition">{isCopied ? 'COPIED!' : 'COPY'}</button>}
                      </div>
                      <div className="p-4 flex-1 overflow-y-auto font-mono text-xs text-gray-400 whitespace-pre-wrap">
                        {generatedPrompt || "Waiting for inputs..."}
                      </div>
                   </div>
                   <p className="text-[10px] text-gray-600 mt-2 text-center">1. Copy Prompt → 2. Paste to Gemini → 3. Paste Result in Editor Tab</p>
                </div>
             </div>
          </div>
        )}
        
        {/* VIEW 2: EDITOR */}
        {activeTab === 'editor' && (
          <div className="h-full flex flex-col max-w-5xl mx-auto p-4 md:p-8">
             <div className="flex flex-wrap gap-2 mb-4">
                <button onClick={() => insertCue('PAUSE')} className="bg-[#222] hover:bg-[#333] border border-gray-700 px-3 py-1.5 rounded text-xs font-bold text-yellow-400">+ [PAUSE]</button>
                <button onClick={() => insertCue('SLIDE')} className="bg-[#222] hover:bg-[#333] border border-gray-700 px-3 py-1.5 rounded text-xs font-bold text-blue-400">+ [SLIDE]</button>
                <div className="ml-auto flex items-center gap-4 text-xs font-mono text-gray-500 bg-[#111] px-4 py-1.5 rounded border border-gray-800">
                   <span>WORDS: <b className="text-white">{wordCount}</b></span>
                   <span>|</span>
                   <span>TIME: <b className={`${estTime > genTime ? 'text-red-500' : 'text-emerald-500'}`}>{estTime} MIN</b></span>
                </div>
             </div>
             <textarea 
               className="flex-1 w-full bg-[#111] border border-gray-800 rounded-2xl p-8 text-lg md:text-xl leading-relaxed text-gray-200 outline-none focus:border-indigo-500 resize-none font-serif placeholder-gray-700"
               placeholder="Paste your generated script here to edit & practice..."
               value={script}
               onChange={e => setScript(e.target.value)}
             />
          </div>
        )}

        {/* VIEW 3: TELEPROMPTER */}
        {activeTab === 'teleprompter' && (
           <div className="absolute inset-0 bg-black z-50 flex flex-col">
              <div className="h-16 bg-[#111] border-b border-gray-800 flex justify-center items-center gap-6 px-4 shrink-0">
                 <button onClick={() => setActiveTab('editor')} className="absolute left-4 text-xs font-bold text-gray-500 hover:text-white">← EDIT</button>
                 <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-gray-500">SPEED</span>
                    <input type="range" min="1" max="10" value={scrollSpeed} onChange={e => setScrollSpeed(Number(e.target.value))} className="w-32 accent-indigo-500" />
                    <span className="text-xs font-mono w-4">{scrollSpeed}</span>
                 </div>
                 <button onClick={() => setIsScrolling(!isScrolling)} className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg transition ${isScrolling ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-green-600 hover:bg-green-500 text-white'}`}>
                   {isScrolling ? '⏸' : '▶'}
                 </button>
              </div>
              <div ref={teleprompterRef} className="flex-1 overflow-y-auto scroll-smooth p-12 md:p-24 text-center">
                 <div className="h-[40vh]"></div>
                 <div className="max-w-4xl mx-auto text-4xl md:text-6xl font-bold leading-relaxed text-white">
                    {script.split('\n').map((line, i) => (
                      <p key={i} className={`mb-12 ${line.includes('[') ? 'text-2xl text-yellow-500 font-mono opacity-80' : ''}`}>{line}</p>
                    ))}
                    {!script && <span className="opacity-30">Go to Editor to add text...</span>}
                 </div>
                 <div className="h-[80vh]"></div>
              </div>
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-500/30 pointer-events-none"></div>
           </div>
        )}

      </div>
    </div>
  );
}