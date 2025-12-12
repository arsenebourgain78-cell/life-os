'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
// ❌ REMOVED: import * as pdfjsLib from 'pdfjs-dist'; (This was causing the crash)

export default function ContextEngine() {
  const [context, setContext] = useState({
    format: 'Google Slides (App Script)', 
    constraints: 'No sentences longer than 20 words.',
  });
  
  const [dna, setDNA] = useState<any>(null);
  const [task, setTask] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedContext = localStorage.getItem('geminiContextDB_v3');
    if (savedContext) setContext(JSON.parse(savedContext));

    const savedDNA = localStorage.getItem('geminiContextDNA');
    if (savedDNA) {
        setDNA(JSON.parse(savedDNA));
    } else {
        setDNA({ level: 'Student', tone: 'Professional', forbiddenWords: 'None' });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('geminiContextDB_v3', JSON.stringify(context));
  }, [context]);

  // --- 📎 SMART FILE UPLOAD LOGIC ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoadingFile(true);

    try {
      let extractedText = "";

      // 1. Handle PDF (Dynamic Import to fix DOMMatrix error)
      if (file.type === 'application/pdf') {
        // ✅ FIX: We import the library ONLY when needed, inside the browser
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(" ");
          extractedText += `\n--- PAGE ${i} ---\n${pageText}`;
        }
      } 
      // 2. Handle Text/MD/CSV
      else {
        extractedText = await file.text();
      }

      setTask(prev => prev + `\n\n=== 📎 FILE CONTENT: ${file.name} ===\n${extractedText}`);
    
    } catch (error) {
      alert("Error reading file. If it's a PDF, ensure it's not password protected.");
      console.error(error);
    } finally {
      setIsLoadingFile(false);
    }
  };

  const generateMegaPrompt = () => {
    if (!dna) return;

    const megaPrompt = `
You are an expert assistant tailored for a user with the following DNA profile.
Adhere STRICTLY to these settings.

### 1. USER DNA (IMMUTABLE CONTEXT)
* **Role/Level:** ${dna.level}
* **Language:** ${dna.language}
* **OS:** ${dna.os}
* **Tone/Voice:** ${dna.tone}
* **Formatting Pref:** ${dna.formatting}
* **FORBIDDEN WORDS:** ${dna.forbiddenWords}
* **Known Weaknesses to Fix:** ${dna.weaknesses}

### 2. TASK CONSTRAINTS
* **Hard Constraints:** ${context.constraints}

### 3. THE CURRENT TASK & CONTEXT
${task}

### 4. OUTPUT INSTRUCTIONS
* **Target Format:** ${context.format}
* **Execution:**
  - If "Google Slides": Generate valid Google Apps Script code.
  - If "PowerPoint": Generate VBA Macro code.
  - If "Oral Script": Provide a spoken-word script with timestamp cues.
    `.trim();

    setGeneratedPrompt(megaPrompt);
    setIsCopied(false);
  };

  const copyToClipboard = () => {
    // ✅ FIX: Safety check for non-secure environments (like IP addresses)
    if (!navigator.clipboard) {
      alert("Clipboard access is restricted by your browser because you are not using 'localhost' or HTTPS. Please select the text and copy manually (Ctrl+C).");
      return;
    }
    
    navigator.clipboard.writeText(generatedPrompt).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      alert("Failed to copy automatically.");
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-300 font-sans p-6 md:p-12">
      
      {/* Header */}
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <span className="text-emerald-500">⚡</span> Gemini Context Engine
          </h1>
          <p className="text-gray-500 text-xs mt-1 font-mono uppercase tracking-widest">Prompt Engineering Terminal</p>
        </div>
        <Link href="/student">
          <button className="text-xs font-bold border border-gray-800 hover:bg-gray-800 px-4 py-2 rounded-full transition">
            ESC
          </button>
        </Link>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#111] p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-2">
                <h2 className="text-sm font-bold text-emerald-400 uppercase tracking-widest">
                1. System Config
                </h2>
                <Link href="/student/context-engine/dna">
                    <button className="text-[10px] font-bold bg-emerald-900/30 text-emerald-400 border border-emerald-900 px-3 py-1.5 rounded hover:bg-emerald-900/50 transition flex items-center gap-2">
                        <span>🧬</span> EDIT DNA
                    </button>
                </Link>
            </div>
            
            <div className="space-y-5">
              <div className="bg-[#0a0a0a] rounded-lg p-3 border border-gray-800">
                 <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Active Profile</label>
                 <div className="text-xs text-gray-300 font-mono">
                    {dna ? `${dna.level} • ${dna.tone} • ${dna.os}` : 'Loading...'}
                 </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Output Format</label>
                <select className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-emerald-500 outline-none transition"
                  value={context.format} onChange={(e) => setContext({...context, format: e.target.value})}>
                  <option>Detailed Oral Script (with Timestamps)</option>
                  <option>Google Slides (App Script Code)</option>
                  <option>PowerPoint (VBA Macro)</option>
                  <option>Study Guide (Notion Markdown)</option>
                  <option>Essay Plan (JSON Structure)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Task Constraints</label>
                <textarea className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-3 text-sm text-white focus:border-emerald-500 outline-none h-24 resize-none transition"
                  value={context.constraints} onChange={(e) => setContext({...context, constraints: e.target.value})} />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col h-full">
            <div className="bg-[#111] p-6 rounded-2xl border border-gray-800 shadow-xl flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-2">
                    <h2 className="text-sm font-bold text-white uppercase tracking-widest">
                    2. Current Mission
                    </h2>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isLoadingFile}
                        className="text-[10px] font-bold bg-gray-800 text-gray-300 px-3 py-1.5 rounded hover:bg-gray-700 transition flex items-center gap-2"
                    >
                        {isLoadingFile ? '⏳ Reading...' : '📎 Load PDF/Txt'}
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept=".txt,.md,.csv,.json,.pdf"
                        onChange={handleFileUpload}
                    />
                </div>
                
                <textarea 
                placeholder="Describe your task here... (Or load a file to paste content automatically)"
                className="w-full bg-[#0a0a0a] border border-gray-700 rounded-lg p-4 text-sm text-white focus:border-white outline-none flex-1 resize-none mb-4"
                value={task}
                onChange={(e) => setTask(e.target.value)}
                />
                <button 
                onClick={generateMegaPrompt}
                className="w-full bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-emerald-900/50 flex items-center justify-center gap-2 tracking-wide"
                >
                <span>⚙️</span> COMPILE DATA
                </button>
            </div>
        </div>

        <div className="lg:col-span-3 flex flex-col h-full">
           <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl p-1 flex-1 flex flex-col relative overflow-hidden h-[500px] lg:h-auto">
             <div className="px-4 py-3 bg-[#111] border-b border-gray-800 flex justify-between items-center">
               <span className="text-[10px] font-mono text-emerald-500 font-bold">TERMINAL_OUTPUT</span>
               {generatedPrompt && (
                 <button onClick={copyToClipboard} className={`text-[10px] font-bold px-3 py-1.5 rounded transition ${isCopied ? 'bg-emerald-500 text-black' : 'bg-gray-800 hover:bg-gray-700 text-white'}`}>{isCopied ? 'COPIED!' : 'COPY'}</button>
               )}
             </div>
             <div className="flex-1 p-4 font-mono text-[10px] md:text-xs text-gray-400 overflow-y-auto whitespace-pre-wrap leading-relaxed scrollbar-thin scrollbar-thumb-gray-800">
               {generatedPrompt || <span className="opacity-30 italic">System ready. Waiting for input...</span>}
             </div>
             <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none"></div>
           </div>
        </div>

      </div>
    </div>
  );
}