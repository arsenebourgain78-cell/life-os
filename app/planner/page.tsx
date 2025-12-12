'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// --- CONFIG ---
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MUSCLE_COLORS: any = {
  chest: 'bg-red-50 text-red-600 border-red-100',
  back: 'bg-blue-50 text-blue-600 border-blue-100',
  legs: 'bg-amber-50 text-amber-600 border-amber-100',
  shoulders: 'bg-orange-50 text-orange-600 border-orange-100',
  arms: 'bg-purple-50 text-purple-600 border-purple-100',
  core: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  custom: 'bg-gray-50 text-gray-500 border-gray-100'
};

const EXERCISE_DB = [
  { id: 'c1', name: 'Barbell Bench Press', bodyPart: 'chest' },
  { id: 'c2', name: 'Incline Dumbbell Press', bodyPart: 'chest' },
  { id: 'b1', name: 'Deadlift', bodyPart: 'back' },
  { id: 'b2', name: 'Pull Up', bodyPart: 'back' },
  { id: 'l1', name: 'Squat', bodyPart: 'legs' },
  { id: 'l2', name: 'Leg Press', bodyPart: 'legs' },
  { id: 's1', name: 'Overhead Press', bodyPart: 'shoulders' },
  { id: 'a1', name: 'Barbell Curl', bodyPart: 'arms' },
  { id: 'cr1', name: 'Plank', bodyPart: 'core' },
];

export default function PlannerPage() {
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 🔥 AUTO-SAVE LOGIC
  const [isLoaded, setIsLoaded] = useState(false);
  const [program, setProgram] = useState<any>({
    Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: []
  });

  // 1. LOAD DATA
  useEffect(() => {
    const savedData = localStorage.getItem('gymAppProgram');
    if (savedData) {
      setProgram(JSON.parse(savedData));
    }
    setIsLoaded(true);
  }, []);

  // 2. SAVE DATA
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('gymAppProgram', JSON.stringify(program));
    }
  }, [program, isLoaded]);

  const openAddModal = (day: string) => {
    setActiveDay(day);
    setIsModalOpen(true);
    setSearchTerm('');
  };

  const addToDay = (exerciseOrName: any) => {
    if (!activeDay) return;
    let exerciseToAdd = exerciseOrName;
    if (typeof exerciseOrName === 'string') {
      exerciseToAdd = { id: Date.now().toString(), name: exerciseOrName, bodyPart: 'custom' };
    }
    const newProgram = { ...program };
    newProgram[activeDay].push({ 
      ...exerciseToAdd, 
      instanceId: Date.now(),
      sets: [{ weight: '', reps: '' }]
    });
    setProgram(newProgram);
    setIsModalOpen(false); 
  };

  const removeExercise = (day: string, index: number) => {
    const newProgram = { ...program };
    newProgram[day].splice(index, 1);
    setProgram(newProgram);
  };

  const filteredExercises = EXERCISE_DB.filter((ex) => ex.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Prevent hydration mismatch
  if (!isLoaded) return <div className="p-10 flex justify-center text-gray-400">Loading Planner...</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-24">
      
      {/* HEADER */}
      <div className="bg-white px-6 py-8 border-b border-gray-200">
           <h1 className="text-3xl font-bold mb-1">Weekly Planner</h1>
           <p className="text-gray-500 text-sm">Design your split here.</p>
      </div>

      {/* --- CALENDAR GRID --- */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {DAYS.map((day) => (
          <div key={day} className="flex flex-col h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className={`px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50/50`}>
              <span className="font-bold text-sm uppercase text-gray-500 tracking-wide">{day}</span>
              <span className="text-[10px] bg-white px-2 py-1 rounded-full border border-gray-200 text-gray-500 font-bold">{program[day].length}</span>
            </div>
            <div className="p-2 flex flex-col gap-2 min-h-[120px]">
              {program[day].map((ex: any, index: number) => (
                <div key={ex.instanceId} className="group relative bg-white border border-gray-100 rounded-xl p-3 shadow-sm hover:border-blue-300 transition-all">
                  <button onClick={(e) => { e.stopPropagation(); removeExercise(day, index); }} className="absolute top-2 right-2 opacity-50 hover:opacity-100 text-gray-400 hover:text-red-500">✕</button>
                  <div className="flex flex-col gap-1">
                    <span className={`self-start text-[10px] px-1.5 rounded font-bold uppercase ${MUSCLE_COLORS[ex.bodyPart] || MUSCLE_COLORS.custom}`}>{ex.bodyPart}</span>
                    <span className="font-bold text-sm text-gray-800 leading-tight pr-4">{ex.name}</span>
                  </div>
                </div>
              ))}
              <button onClick={() => openAddModal(day)} className="mt-auto py-3 text-xs text-gray-400 font-bold border border-dashed border-gray-200 rounded-xl hover:bg-gray-50 transition">+ Add</button>
            </div>
          </div>
        ))}
      </div>

      {/* --- BOTTOM NAVIGATION BAR --- */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 pb-safe pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 flex justify-around">
        <Link href="/" className="flex flex-col items-center p-2 text-gray-400 hover:text-gray-600 transition">
           <span className="text-xl mb-1">💪</span>
           <span className="text-[10px] font-bold uppercase tracking-wide">Workout</span>
        </Link>
        <Link href="/planner" className="flex flex-col items-center p-2 text-blue-600">
           <span className="text-xl mb-1">📅</span>
           <span className="text-[10px] font-bold uppercase tracking-wide">Planner</span>
        </Link>
      </div>

      {/* --- MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-lg h-[85vh] sm:h-[600px] sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-lg text-gray-800">Add to {activeDay}</h3>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full text-gray-500 font-bold">✕</button>
            </div>
            <div className="p-4 border-b border-gray-100">
               <input type="text" placeholder="🔍 Type exercise name..." className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus />
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {searchTerm && (
                <button onClick={() => addToDay(searchTerm)} className="w-full text-left p-4 bg-blue-50 text-blue-700 font-bold rounded-xl flex items-center gap-2">
                  <span className="text-xl">+</span> Create "{searchTerm}"
                </button>
              )}
              {filteredExercises.map((ex) => (
                <button key={ex.id} onClick={() => addToDay(ex)} className="w-full text-left p-4 hover:bg-gray-50 rounded-xl border-b border-gray-50 last:border-0 flex justify-between items-center group">
                  <span className="font-bold text-gray-700">{ex.name}</span>
                  <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase ${MUSCLE_COLORS[ex.bodyPart]}`}>{ex.bodyPart}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}