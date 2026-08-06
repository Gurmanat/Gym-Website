import React, { useState } from 'react';
import { Calculator, Flame, Activity, Zap, CheckCircle2 } from 'lucide-react';

export const BMICalculator: React.FC = () => {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(74);
  const [age, setAge] = useState(26);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activityLevel, setActivityLevel] = useState<number>(1.55); // Moderate

  // Metric to imperial helpers
  const heightInches = Math.round(heightCm / 2.54);
  const weightLbs = Math.round(weightKg * 2.20462);

  const calculateBMI = (): number => {
    if (unit === 'metric') {
      const hM = heightCm / 100;
      return Math.round((weightKg / (hM * hM)) * 10) / 10;
    } else {
      return Math.round(((weightLbs / (heightInches * heightInches)) * 703) * 10) / 10;
    }
  };

  const calculateTDEE = (): number => {
    // Harris-Benedict formula estimate
    let bmr = 0;
    if (gender === 'male') {
      bmr = 88.362 + (13.397 * weightKg) + (4.799 * heightCm) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weightKg) + (3.098 * heightCm) - (4.330 * age);
    }
    return Math.round(bmr * activityLevel);
  };

  const bmi = calculateBMI();
  const tdee = calculateTDEE();

  const getBMICategory = (val: number) => {
    if (val < 18.5) return { name: 'Underweight', color: 'text-amber-400', barBg: 'bg-amber-400', recommendation: 'Focus on progressive surplus calories & hypertrophy strength training.' };
    if (val <= 24.9) return { name: 'Optimal Healthy Weight', color: 'text-emerald-400', barBg: 'bg-emerald-400', recommendation: 'Maintain athletic conditioning, body recomposition & mobility routines.' };
    if (val <= 29.9) return { name: 'Overweight Range', color: 'text-amber-400', barBg: 'bg-amber-400', recommendation: 'Combine high-energy HIIT cardio with compound strength sessions.' };
    return { name: 'Obese Range', color: 'text-rose-400', barBg: 'bg-rose-400', recommendation: 'Follow a low-impact cardio schedule & caloric deficit nutrition blueprint.' };
  };

  const cat = getBMICategory(bmi);

  return (
    <section id="bmi" className="py-24 bg-slate-900/40 relative border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Description */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <Calculator className="w-3.5 h-3.5" /> Precision Body Metrics
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Instant BMI & Caloric <br />
              <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
                Needs Calculator
              </span>
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Understand your baseline biometric metrics. Adjust your height, weight, and activity level to unlock customized daily caloric targets (TDEE) and gym workout recommendations.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Calculates lean body mass & daily expenditure (TDEE)</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Provides immediate diet & gym class regimen pairing</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Calculator Box */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            {/* Unit Toggle */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" /> Biometric Input Controls
              </span>
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setUnit('metric')}
                  className={`px-3 py-1.5 rounded-lg transition ${unit === 'metric' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
                >
                  Metric (kg/cm)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('imperial')}
                  className={`px-3 py-1.5 rounded-lg transition ${unit === 'imperial' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'}`}
                >
                  Imperial (lbs/in)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              {/* Height Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Height</span>
                  <span className="text-white font-mono">
                    {unit === 'metric' ? `${heightCm} cm` : `${heightInches} inches`}
                  </span>
                </div>
                <input
                  type="range"
                  min="130"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              {/* Weight Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Weight</span>
                  <span className="text-white font-mono">
                    {unit === 'metric' ? `${weightKg} kg` : `${weightLbs} lbs`}
                  </span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="160"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              {/* Age Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Age</span>
                  <span className="text-white font-mono">{age} Years</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="80"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              {/* Gender Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-400">Gender</span>
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`py-2 rounded-xl border transition ${gender === 'male' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                  >
                    Male
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`py-2 rounded-xl border transition ${gender === 'female' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'}`}
                  >
                    Female
                  </button>
                </div>
              </div>
            </div>

            {/* Results Box */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Your BMI Score</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white font-mono">{bmi}</span>
                  <span className={`text-xs font-bold ${cat.color}`}>{cat.name}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{cat.recommendation}</p>
              </div>

              <div className="border-t sm:border-t-0 sm:border-l border-slate-800 sm:pl-6 pt-4 sm:pt-0">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-400" /> Daily Caloric Needs (TDEE)
                </span>
                <span className="text-3xl font-black text-amber-400 font-mono block">{tdee} kcal/day</span>
                <span className="text-[11px] text-slate-400 block mt-1">Maintenance calories to sustain current weight.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
