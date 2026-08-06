import React, { useState, useEffect } from 'react';
import { Dumbbell, Play, CheckCircle2, Clock, RotateCcw, Award, ChevronRight, Plus, Video } from 'lucide-react';
import { WorkoutPlan, ExerciseItem } from '../../types';
import { getUserWorkoutPlan, saveWorkoutPlan } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

export const WorkoutModule: React.FC = () => {
  const { userProfile } = useAuth();
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [activeTimer, setActiveTimer] = useState<number | null>(null);
  const [timerLeft, setTimerLeft] = useState<number>(0);

  useEffect(() => {
    if (userProfile) {
      getUserWorkoutPlan(userProfile.uid).then((plan) => {
        if (plan) {
          setWorkout(plan);
          setExercises(plan.exercises);
        } else {
          // Fallback initial hyper-workout plan
          const defaultPlan: WorkoutPlan = {
            id: `workout-${userProfile.uid}`,
            userId: userProfile.uid,
            memberEmail: userProfile.email,
            memberName: userProfile.displayName,
            trainerId: 'trainer-1',
            trainerName: 'Marcus Vance',
            title: 'Hypertrophy & Upper Body Power Routine',
            level: 'Intermediate',
            assignedDate: new Date().toISOString().split('T')[0],
            exercises: [
              { id: 'ex-1', name: 'Barbell Incline Bench Press', category: 'Chest', sets: 4, reps: '8-10 reps', restSeconds: 90, completed: false, notes: 'Control 3-sec eccentric lowering' },
              { id: 'ex-2', name: 'Weighted Lat Pulldown', category: 'Back', sets: 4, reps: '10-12 reps', restSeconds: 60, completed: false, notes: 'Squeeze shoulder blades at bottom' },
              { id: 'ex-3', name: 'Dumbbell Shoulder Overhead Press', category: 'Shoulders', sets: 3, reps: '10 reps', restSeconds: 60, completed: false },
              { id: 'ex-4', name: 'Cable Tricep Pushdowns', category: 'Arms', sets: 3, reps: '12-15 reps', restSeconds: 45, completed: false },
              { id: 'ex-5', name: 'Hanging Leg Raises', category: 'Core', sets: 3, reps: '15 reps', restSeconds: 45, completed: false }
            ]
          };
          setWorkout(defaultPlan);
          setExercises(defaultPlan.exercises);
        }
      }).catch(console.error);
    }
  }, [userProfile]);

  // Countdown timer interval
  useEffect(() => {
    let timer: any;
    if (activeTimer !== null && timerLeft > 0) {
      timer = setInterval(() => {
        setTimerLeft((t) => t - 1);
      }, 1000);
    } else if (timerLeft === 0 && activeTimer !== null) {
      setActiveTimer(null);
    }
    return () => clearInterval(timer);
  }, [activeTimer, timerLeft]);

  const toggleExercise = async (id: string) => {
    const updated = exercises.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e));
    setExercises(updated);

    if (workout) {
      const newPlan = { ...workout, exercises: updated };
      setWorkout(newPlan);
      await saveWorkoutPlan(newPlan);
    }

    const allDone = updated.every((e) => e.completed);
    if (allDone) {
      confetti({ particleCount: 100, spread: 80 });
    }
  };

  const startRestTimer = (seconds: number) => {
    setActiveTimer(seconds);
    setTimerLeft(seconds);
  };

  const completedCount = exercises.filter((e) => e.completed).length;
  const progressPercent = exercises.length > 0 ? Math.round((completedCount / exercises.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              {workout?.level || 'Custom'} Program
            </span>
            <span className="text-xs text-slate-400">Assigned by Coach {workout?.trainerName || 'Marcus'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{workout?.title || 'Daily Workout Routine'}</h2>
          <p className="text-xs text-slate-400 mt-1">Track your sets, check off completed reps, and stay on rest timers.</p>
        </div>

        {/* Progress Circle / Box */}
        <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 flex items-center gap-4 min-w-[200px]">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-lg">
            {progressPercent}%
          </div>
          <div>
            <span className="text-xs font-bold text-white block">Workout Completion</span>
            <span className="text-[11px] text-slate-400 font-mono">
              {completedCount} / {exercises.length} Exercises Done
            </span>
          </div>
        </div>
      </div>

      {/* Rest Timer Widget */}
      {activeTimer !== null && (
        <div className="p-4 rounded-2xl bg-amber-950/60 border border-amber-500/40 flex items-center justify-between text-amber-300 shadow-lg">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider block">Rest Interval Timer</span>
              <span className="text-2xl font-black font-mono">{timerLeft}s</span>
            </div>
          </div>
          <button
            onClick={() => setActiveTimer(null)}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold hover:bg-amber-500/30"
          >
            Skip Rest
          </button>
        </div>
      )}

      {/* Exercises List */}
      <div className="space-y-4">
        {exercises.map((item, idx) => (
          <div
            key={item.id}
            className={`p-5 rounded-2xl border transition ${
              item.completed
                ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-300'
                : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-white'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleExercise(item.id)}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center border transition mt-1 ${
                    item.completed
                      ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                      : 'bg-slate-800 text-slate-500 border-slate-700 hover:border-amber-500'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400">#{idx + 1}</span>
                    <h4 className={`text-base font-bold ${item.completed ? 'line-through text-slate-400' : 'text-white'}`}>
                      {item.name}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                      {item.category}
                    </span>
                  </div>

                  {item.notes && <p className="text-xs text-slate-400 mt-1 italic">Note: {item.notes}</p>}

                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-slate-300">
                    <span>Sets: <strong className="text-amber-400">{item.sets}</strong></span>
                    <span>Reps: <strong className="text-amber-400">{item.reps}</strong></span>
                    <span>Rest: <strong className="text-slate-400">{item.restSeconds}s</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => startRestTimer(item.restSeconds)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Rest {item.restSeconds}s
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
