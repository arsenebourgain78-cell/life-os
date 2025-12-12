'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// --- CONFIG ---
const MUSCLES = ['all', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core'];

const MUSCLE_COLORS: any = {
  chest: 'bg-red-100 text-red-700 border-red-100',
  back: 'bg-blue-100 text-blue-700 border-blue-100',
  legs: 'bg-amber-50 text-amber-600 border-amber-100',
  shoulders: 'bg-orange-50 text-orange-600 border-orange-100',
  arms: 'bg-purple-50 text-purple-600 border-purple-100',
  core: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  custom: 'bg-gray-50 text-gray-500 border-gray-100'
};

const EXERCISE_DB = [
  { id: 'c1', name: 'Barbell Bench Press', bodyPart: 'chest' },
  { id: 'c2', name: 'Incline Dumbbell Press', bodyPart: 'chest' },
  { id: 'c3', name: 'Cable Fly', bodyPart: 'chest' },
  { id: 'c4', name: 'Push Up', bodyPart: 'chest' },
  { id: 'c5', name: 'Dips', bodyPart: 'chest' },
  { id: 'b1', name: 'Deadlift', bodyPart: 'back' },
  { id: 'b2', name: 'Pull Up', bodyPart: 'back' },
  { id: 'b3', name: 'Lat Pulldown', bodyPart: 'back' },
  { id: 'b4', name: 'Seated Row', bodyPart: 'back' },
  { id: 'b5', name: 'Dumbbell Row', bodyPart: 'back' },
  { id: 'l1', name: 'Squat', bodyPart: 'legs' },
  { id: 'l2', name: 'Leg Press', bodyPart: 'legs' },
  { id: 'l3', name: 'Romanian Deadlift', bodyPart: 'legs' },
  { id: 'l4', name: 'Leg Extension', bodyPart: 'legs' },
  { id: 'l5', name: 'Leg Curl', bodyPart: 'legs' },
  { id: 's1', name: 'Overhead Press', bodyPart: 'shoulders' },
  { id: 's2', name: 'Lateral Raise', bodyPart: 'shoulders' },
  { id: 'a1', name: 'Barbell Curl', bodyPart: 'arms' },
  { id: 'a2', name: 'Tricep Pushdown', bodyPart: 'arms' },
  { id: 'a3', name: 'Hammer Curl', bodyPart: 'arms' },
  { id: 'cr1', name: 'Plank', bodyPart: 'core' },
];

export default function CalendarApp() {
  const [view, setView] = useState<'calendar' | 'workout'>('calendar');
  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [selectedDateKey, setSelectedDateKey] = useState(''); 
  
  // DATA
  const [history, setHistory] = useState<any>({}); 
  const [isLoaded, setIsLoaded] = useState(false);

  // MODAL
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState('all');

  // LOAD
  useEffect(() => {
    const savedData = localStorage.getItem('gymAppHistory');
    if (savedData) {
      setHistory(JSON.parse(savedData));
    }
    setIsLoaded(true);
  }, []);

  // SAVE
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('gymAppHistory', JSON.stringify(history));
    }
  }, [history, isLoaded]);

  // CALENDAR HELPERS
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay(); 
  const getAdjustedFirstDay = (year: number, month: number) => {
    const day = getFirstDayOfMonth(year, month);
    return day === 0 ? 6 : day - 1; 
  };

  const handleDayClick = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateKey(dateKey);
    setView('workout');
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  // WORKOUT HELPERS
  const currentExercises = history[selectedDateKey] || [];

  const addToWorkout = (exerciseOrName: any) => {
    let exerciseToAdd = exerciseOrName;
    if (typeof exerciseOrName === 'string') {
      exerciseToAdd = { id: Date.now().toString(), name: exerciseOrName, bodyPart: 'custom' };
    }
    
    const newHistory = { ...history };
    if (!newHistory[selectedDateKey]) newHistory[selectedDateKey] = [];
    
    newHistory[selectedDateKey].push({
      ...exerciseToAdd,
      instanceId: Date.now(),
      sets: [{ weight: '', reps: '' }] 
    });
    
    setHistory(newHistory);
    setIsModalOpen(false);
    setSearchTerm('');
  };

  // --- DELETE FUNCTIONS ---
  const removeExercise = (exIndex: number) => {
    if(!confirm("Delete this exercise?")) return; 
    const newHistory = { ...history };
    newHistory[selectedDateKey].splice(exIndex, 1);
    setHistory(newHistory);
  };

  const removeSet = (exIndex: number, setIndex: number) => {
    const newHistory = { ...history };
    newHistory[selectedDateKey][exIndex].sets.splice(setIndex, 1);
    setHistory(newHistory);
  };

  const addSet = (exIndex: number) => {
    const newHistory = { ...history };
    newHistory[selectedDateKey][exIndex].sets.push({ weight: '', reps: '' });
    setHistory(newHistory);
  };

  const updateSet = (exIndex: number, setIndex: number, field: string, val: string) => {
    const newHistory = { ...history };
    newHistory[selectedDateKey][exIndex].sets[setIndex][field] = val;
    setHistory(newHistory);
  };

  const calculateVolume = () => {
    if (!currentExercises) return 0;
    let vol = 0;
    currentExercises.forEach((ex: any) => {
      ex.sets.forEach((s: any) => vol += (Number(s.weight || 0) * Number(s.reps || 0)));
    });
    return vol;
  };

  const filteredExercises = EXERCISE_DB.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscle = selectedMuscle === 'all' || ex.bodyPart === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  if (!isLoaded) return <div className="p-10 text-gray-400">Loading Calendar...</div>;

  // =========================================================
  // VIEW 1: THE BIG CALENDAR
  // =========================================================
  if (view === 'calendar') {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startDay = getAdjustedFirstDay(year, month);
    const monthName = currentDate.toLocaleString('default', { month: 'long' });
    const todayKey = new Date().toISOString().split('T')[0];

    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-4 md:p-8">
        
        {/* Navigation Bar */}
        <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center">
            <Link href="/" className="text-sm font-bold text-gray-500 hover:text-black">
                ← Back to Hub
            </Link>
            <span className="text-xs font-bold bg-black text-white px-2 py-1 rounded">WORKOUT LOG</span>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold capitalize">{monthName} {year}</h1>
            <div className="flex gap-2">
              <button onClick={() => changeMonth(-1)} className="p-2 bg-white rounded-lg border hover:bg-gray-50">←</button>
              <button onClick={() => changeMonth(1)} className="p-2 bg-white rounded-lg border hover:bg-gray-50">→</button>
            </div>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d}>{d}</div>)}
          </div>

          {/* The Grid */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square"></div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              
              const hasWorkout = history[dateKey] && history[dateKey].length > 0;
              const isToday = dateKey === todayKey;

              return (
                <button
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className={`
                    aspect-square rounded-xl border flex flex-col items-start justify-between p-2 transition-all hover:scale-[1.02] relative overflow-hidden
                    ${hasWorkout 
                        ? 'bg-emerald-100 border-emerald-300 ring-2 ring-emerald-400' 
                        : isToday 
                            ? 'bg-blue-50 border-blue-200' 
                            : 'bg-white border-gray-200 hover:border-blue-300'
                    }
                  `}
                >
                  <span className={`text-sm font-bold z-10 ${hasWorkout ? 'text-emerald-800' : isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                    {day}
                  </span>
                  
                  {hasWorkout && (
                    <div className="z-10 mt-auto flex gap-0.5 flex-wrap content-end">
                       {history[dateKey].slice(0, 4).map((_: any, idx: number) => (
                           <div key={idx} className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
                       ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW 2: THE WORKOUT INTERFACE
  // =========================================================
  const prettyDate = new Date(selectedDateKey).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans flex flex-col">
      
      <div className="bg-[#1e1e1e] text-white p-4 sticky top-0 z-20 flex justify-between items-center shadow-md">
         <button onClick={() => setView('calendar')} className="text-sm font-bold bg-white/10 px-3 py-1.5 rounded hover:bg-white/20">
           ← Calendar
         </button>
         <div className="font-bold uppercase tracking-wider">Systeme Lucas</div>
      </div>

      <div className="flex-1 p-6 max-w-2xl mx-auto w-full pb-32">
        
        <div className="flex justify-between items-end mb-8 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-3xl font-bold">{prettyDate}</h2>
            <p className="text-gray-400 text-sm mt-1">{currentExercises.length} Exercises</p>
          </div>
          <div className="text-right">
             <div className="text-xs font-bold text-gray-400 uppercase">Volume</div>
             <div className="text-xl font-mono font-bold text-blue-600">{calculateVolume().toLocaleString()} kg</div>
          </div>
        </div>

        <div className="space-y-6">
          {currentExercises.map((ex: any, exIndex: number) => (
             <div key={ex.instanceId} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
               
               <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-gray-800">{ex.name}</h3>
                    <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wide ${MUSCLE_COLORS[ex.bodyPart] || 'bg-gray-100'}`}>
                        {ex.bodyPart}
                    </span>
                  </div>
                  <button onClick={() => removeExercise(exIndex)} className="text-gray-300 hover:text-red-500 transition p-1">🗑️</button>
               </div>
               
               <div className="space-y-3">
                 {ex.sets.map((set: any, setIndex: number) => (
                   <div key={setIndex} className="flex gap-3 items-center group">
                      <span className="text-xs text-gray-300 font-mono font-bold w-4">#{setIndex + 1}</span>
                      <div className="flex-1 grid grid-cols-2 gap-3">
                         <div className="relative">
                            <input type="number" placeholder="0" className="w-full bg-gray-50 rounded-lg p-2 text-center font-bold outline-none focus:ring-2 focus:ring-blue-100" 
                              value={set.weight} onChange={(e) => updateSet(exIndex, setIndex, 'weight', e.target.value)} />
                            <span className="absolute right-2 top-2.5 text-[10px] text-gray-400 font-bold">KG</span>
                         </div>
                         <div className="relative">
                            <input type="number" placeholder="0" className="w-full bg-gray-50 rounded-lg p-2 text-center font-bold outline-none focus:ring-2 focus:ring-blue-100" 
                              value={set.reps} onChange={(e) => updateSet(exIndex, setIndex, 'reps', e.target.value)} />
                            <span className="absolute right-2 top-2.5 text-[10px] text-gray-400 font-bold">REPS</span>
                         </div>
                      </div>
                      <button onClick={() => removeSet(exIndex, setIndex)} className="w-6 h-6 flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition">✕</button>
                   </div>
                 ))}
               </div>
               <button onClick={() => addSet(exIndex)} className="w-full mt-4 py-2 text-xs font-bold text-gray-400 uppercase border border-dashed border-gray-200 rounded-lg hover:bg-gray-50">+ Set</button>
             </div>
          ))}

          {currentExercises.length === 0 && (
            <div className="text-center py-20 text-gray-300">
              <div className="text-4xl mb-2">💤</div>
              Tap + to start workout
            </div>
          )}
        </div>
      </div>

      <button onClick={() => setIsModalOpen(true)} className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl flex items-center justify-center text-2xl z-40 active:scale-95 transition">+</button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-lg h-[85vh] sm:h-[600px] sm:rounded-2xl rounded-t-2xl flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-lg text-gray-800">Add to {prettyDate}</h3>
              <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full text-gray-500 font-bold">✕</button>
            </div>
            <div className="p-4 border-b border-gray-100">
               <input type="text" placeholder="🔍 Search..." className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus />
               <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar">
                  {MUSCLES.map(m => <button key={m} onClick={() => setSelectedMuscle(m)} className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize whitespace-nowrap transition-colors ${selectedMuscle === m ? 'bg-black text-white' : 'bg-gray-100 text-gray-500'}`}>{m}</button>)}
               </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {searchTerm && <button onClick={() => addToWorkout(searchTerm)} className="w-full text-left p-4 bg-blue-50 text-blue-700 font-bold rounded-xl flex items-center gap-2"><span className="text-xl">+</span> Create "{searchTerm}"</button>}
              {filteredExercises.map((ex) => (
                <button key={ex.id} onClick={() => addToWorkout(ex)} className="w-full text-left p-4 hover:bg-gray-50 rounded-xl border-b border-gray-50 last:border-0 flex justify-between items-center group">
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