import React, { useState, useEffect } from 'react';
import { Users, Calendar, Dumbbell, Utensils, CheckCircle2, Plus, Sparkles, Award } from 'lucide-react';
import { getAllUsers, saveWorkoutPlan, saveDietPlan } from '../../services/firestore';
import { UserProfile, WorkoutPlan, DietPlan } from '../../types';
import confetti from 'canvas-confetti';

export const TrainerDashboard: React.FC = () => {
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [selectedMember, setSelectedMember] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'members' | 'create-workout' | 'create-diet'>('members');

  // Workout Creation Form
  const [workoutTitle, setWorkoutTitle] = useState('Upper Body Power & Hypertrophy');
  const [exercise1, setExercise1] = useState('Barbell Bench Press');
  const [exercise2, setExercise2] = useState('Lat Pulldown');

  // Diet Creation Form
  const [dietTitle, setDietTitle] = useState('High Protein Recomposition Plan');
  const [calories, setCalories] = useState(2500);
  const [protein, setProtein] = useState(180);

  useEffect(() => {
    getAllUsers().then((res) => {
      const m = res.filter((u) => u.role === 'member');
      setMembers(m);
      if (m.length > 0) setSelectedMember(m[0]);
    }).catch(console.error);
  }, []);

  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    const plan: WorkoutPlan = {
      id: `workout-${selectedMember.uid}`,
      userId: selectedMember.uid,
      memberEmail: selectedMember.email,
      memberName: selectedMember.displayName,
      trainerId: 'trainer-1',
      trainerName: 'Marcus Vance',
      title: workoutTitle,
      level: 'Intermediate',
      assignedDate: new Date().toISOString().split('T')[0],
      exercises: [
        { id: '1', name: exercise1, category: 'Compound', sets: 4, reps: '8-10 reps', restSeconds: 90, completed: false },
        { id: '2', name: exercise2, category: 'Hypertrophy', sets: 4, reps: '10-12 reps', restSeconds: 60, completed: false }
      ]
    };

    await saveWorkoutPlan(plan);
    confetti({ particleCount: 60 });
    setActiveTab('members');
  };

  const handleCreateDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    const plan: DietPlan = {
      id: `diet-${selectedMember.uid}`,
      userId: selectedMember.uid,
      memberEmail: selectedMember.email,
      memberName: selectedMember.displayName,
      trainerId: 'trainer-1',
      trainerName: 'Marcus Vance',
      title: dietTitle,
      dailyCalories: calories,
      proteinGrams: protein,
      carbsGrams: 220,
      fatGrams: 65,
      waterLitres: 3.5,
      meals: [
        { time: '08:00 AM', mealName: 'Breakfast', description: '4 Egg Whites + Oatmeal', calories: 450, protein: 35, carbs: 45, fat: 8 }
      ],
      supplements: ['Whey Protein', 'Creatine 5g']
    };

    await saveDietPlan(plan);
    confetti({ particleCount: 60 });
    setActiveTab('members');
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Head Athletic Coach Portal
          </span>
          <h2 className="text-3xl font-extrabold text-white">Trainer Workspace</h2>
        </div>

        <div className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'members' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Users className="w-4 h-4" /> Assigned Clients ({members.length})
          </button>
          <button
            onClick={() => setActiveTab('create-workout')}
            className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'create-workout' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Dumbbell className="w-4 h-4" /> + Assign Workout
          </button>
          <button
            onClick={() => setActiveTab('create-diet')}
            className={`px-4 py-2.5 rounded-xl transition flex items-center gap-2 ${activeTab === 'create-diet' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
          >
            <Utensils className="w-4 h-4" /> + Assign Diet
          </button>
        </div>
      </div>

      {activeTab === 'members' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {members.map((m) => (
            <div key={m.uid} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
                  {m.displayName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{m.displayName}</h4>
                  <span className="text-xs text-slate-400">{m.email}</span>
                </div>
              </div>

              <div className="pt-2 text-xs text-slate-300 font-mono space-y-1">
                <div>QR ID: {m.qrCodeId}</div>
                <div>Status: <span className="text-emerald-400 font-bold">{m.status}</span></div>
              </div>

              <button
                onClick={() => {
                  setSelectedMember(m);
                  setActiveTab('create-workout');
                }}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-bold text-amber-300 border border-slate-700"
              >
                Assign Customized Plans
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'create-workout' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 max-w-lg space-y-4">
          <h3 className="text-base font-bold text-white">
            Create Workout Plan for {selectedMember?.displayName || 'Member'}
          </h3>
          <form onSubmit={handleCreateWorkout} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Routine Title</label>
              <input
                type="text"
                required
                value={workoutTitle}
                onChange={(e) => setWorkoutTitle(e.target.value)}
                className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Exercise #1</label>
              <input
                type="text"
                required
                value={exercise1}
                onChange={(e) => setExercise1(e.target.value)}
                className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Exercise #2</label>
              <input
                type="text"
                required
                value={exercise2}
                onChange={(e) => setExercise2(e.target.value)}
                className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
            >
              Assign Routine To Member
            </button>
          </form>
        </div>
      )}

      {activeTab === 'create-diet' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 max-w-lg space-y-4">
          <h3 className="text-base font-bold text-white">
            Create Nutrition Plan for {selectedMember?.displayName || 'Member'}
          </h3>
          <form onSubmit={handleCreateDiet} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Diet Title</label>
              <input
                type="text"
                required
                value={dietTitle}
                onChange={(e) => setDietTitle(e.target.value)}
                className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Calories</label>
                <input
                  type="number"
                  required
                  value={calories}
                  onChange={(e) => setCalories(Number(e.target.value))}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Protein (g)</label>
                <input
                  type="number"
                  required
                  value={protein}
                  onChange={(e) => setProtein(Number(e.target.value))}
                  className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition"
            >
              Assign Nutrition Blueprint
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
