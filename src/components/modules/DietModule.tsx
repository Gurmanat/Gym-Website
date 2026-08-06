import React, { useState, useEffect } from 'react';
import { Utensils, Droplets, Flame, Plus, CheckCircle2, Award, Sparkles } from 'lucide-react';
import { DietPlan, MealItem } from '../../types';
import { getUserDietPlan, saveDietPlan } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

export const DietModule: React.FC = () => {
  const { userProfile } = useAuth();
  const [diet, setDiet] = useState<DietPlan | null>(null);
  const [currentWater, setCurrentWater] = useState<number>(1.5); // Litres

  useEffect(() => {
    if (userProfile) {
      getUserDietPlan(userProfile.uid).then((plan) => {
        if (plan) {
          setDiet(plan);
        } else {
          // Default baseline diet plan
          const defaultDiet: DietPlan = {
            id: `diet-${userProfile.uid}`,
            userId: userProfile.uid,
            memberEmail: userProfile.email,
            memberName: userProfile.displayName,
            trainerId: 'trainer-4',
            trainerName: 'Sarah Jenkins',
            title: 'Lean Recomposition & High Protein Blueprint',
            dailyCalories: 2450,
            proteinGrams: 185,
            carbsGrams: 220,
            fatGrams: 65,
            waterLitres: 3.5,
            meals: [
              { time: '07:30 AM', mealName: 'Power Breakfast', description: '4 Egg whites + 1 whole egg omelet with spinach, 80g oats with blue berries & whey protein.', calories: 550, protein: 45, carbs: 55, fat: 12 },
              { time: '11:00 AM', mealName: 'Mid-Morning Snack', description: 'Greek yogurt 200g + 15g almonds & green tea.', calories: 240, protein: 22, carbs: 12, fat: 9 },
              { time: '01:30 PM', mealName: 'Athletic Performance Lunch', description: '200g Grilled chicken breast + 150g jasmine rice + steamed broccoli with olive oil.', calories: 680, protein: 52, carbs: 65, fat: 14 },
              { time: '05:00 PM', mealName: 'Pre-Workout Fuel', description: '1 Banana + rice cakes with 20g peanut butter.', calories: 280, protein: 8, carbs: 45, fat: 9 },
              { time: '08:30 PM', mealName: 'Recovery Dinner', description: '200g Salmon fillet or lean beef + sweet potato mash & asparagus.', calories: 700, protein: 58, carbs: 43, fat: 21 }
            ],
            supplements: ['Omega-3 Fish Oil (2000mg)', 'Multivitamin + Zinc', 'Whey Isolate Post-Workout (1 Scoop)', 'Creatine Monohydrate (5g daily)']
          };
          setDiet(defaultDiet);
        }
      }).catch(console.error);
    }
  }, [userProfile]);

  const addWater = (amountLitres: number) => {
    const updated = Math.round((currentWater + amountLitres) * 10) / 10;
    setCurrentWater(updated);
    if (diet && updated >= diet.waterLitres) {
      confetti({ particleCount: 50, spread: 60 });
    }
  };

  const targetWater = diet?.waterLitres || 3.5;
  const waterPercent = Math.min(100, Math.round((currentWater / targetWater) * 100));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
          <div>
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20 mb-2 inline-block">
              Sports Nutrition Blueprint
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{diet?.title || 'Daily Meal & Nutrition Plan'}</h2>
            <p className="text-xs text-slate-400 mt-1">Designed by Sports Nutritionist {diet?.trainerName || 'Sarah Jenkins'}</p>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
            <Flame className="w-8 h-8 text-orange-400" />
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Target Energy</span>
              <span className="text-2xl font-black text-white font-mono">{diet?.dailyCalories || 2450} kcal</span>
            </div>
          </div>
        </div>

        {/* Macro Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <span className="text-xs font-bold text-slate-400 block mb-1">Protein</span>
            <span className="text-xl font-extrabold text-amber-400 font-mono">{diet?.proteinGrams || 185}g</span>
            <span className="text-[10px] text-slate-500 block mt-1">Muscle Protein Synthesis</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <span className="text-xs font-bold text-slate-400 block mb-1">Carbohydrates</span>
            <span className="text-xl font-extrabold text-amber-400 font-mono">{diet?.carbsGrams || 220}g</span>
            <span className="text-[10px] text-slate-500 block mt-1">Glycogen Muscle Energy</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <span className="text-xs font-bold text-slate-400 block mb-1">Healthy Fats</span>
            <span className="text-xl font-extrabold text-rose-400 font-mono">{diet?.fatGrams || 65}g</span>
            <span className="text-[10px] text-slate-500 block mt-1">Hormonal Balance</span>
          </div>
        </div>
      </div>

      {/* Water Hydration Tracker */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Daily Hydration Tracker</h3>
          </div>
          <p className="text-xs text-slate-400">
            Current: <strong className="text-amber-300 font-mono text-sm">{currentWater} L</strong> / Target: <span className="font-mono">{targetWater} L</span> ({waterPercent}%)
          </p>
          <div className="w-full sm:w-64 h-2 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-400 to-blue-500 rounded-full" style={{ width: `${waterPercent}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => addWater(0.25)}
            className="py-2 px-3.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" /> +250ml Glass
          </button>
          <button
            onClick={() => addWater(0.5)}
            className="py-2 px-3.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" /> +500ml Bottle
          </button>
        </div>
      </div>

      {/* Meals Schedule */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Meals Schedule & Menu</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {diet?.meals.map((meal, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400">{meal.time}</span>
                <span className="text-xs font-bold text-white font-mono">{meal.calories} kcal</span>
              </div>
              <h4 className="text-base font-bold text-white">{meal.mealName}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{meal.description}</p>
              <div className="pt-2 border-t border-slate-800 flex gap-4 text-[11px] font-mono text-slate-400">
                <span>P: <strong className="text-slate-200">{meal.protein}g</strong></span>
                <span>C: <strong className="text-slate-200">{meal.carbs}g</strong></span>
                <span>F: <strong className="text-slate-200">{meal.fat}g</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
