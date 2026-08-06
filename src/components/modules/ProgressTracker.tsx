import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity, Plus, TrendingDown, Calendar, Scale, Sparkles } from 'lucide-react';
import { BodyMeasurement } from '../../types';
import { getUserMeasurements, saveBodyMeasurement } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

export const ProgressTracker: React.FC = () => {
  const { userProfile } = useAuth();
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [weight, setWeight] = useState<number>(76);
  const [height, setHeight] = useState<number>(175);
  const [fat, setFat] = useState<number>(16.5);
  const [chest, setChest] = useState<number>(102);
  const [waist, setWaist] = useState<number>(82);
  const [arms, setArms] = useState<number>(38);
  const [showLogModal, setShowLogModal] = useState(false);

  useEffect(() => {
    if (userProfile) {
      getUserMeasurements(userProfile.uid).then((data) => {
        if (data.length > 0) {
          setMeasurements(data.sort((a, b) => a.date.localeCompare(b.date)));
        } else {
          // Seed initial progressive entries
          const sampleHistory: BodyMeasurement[] = [
            { id: '1', userId: userProfile.uid, date: '2026-05-01', weight: 82.5, height: 175, bmi: 26.9, bodyFatPercentage: 21.0, chest: 100, waist: 90, arms: 36 },
            { id: '2', userId: userProfile.uid, date: '2026-06-01', weight: 79.0, height: 175, bmi: 25.8, bodyFatPercentage: 18.5, chest: 101, waist: 86, arms: 37 },
            { id: '3', userId: userProfile.uid, date: '2026-07-01', weight: 76.5, height: 175, bmi: 25.0, bodyFatPercentage: 16.2, chest: 103, waist: 82, arms: 38.5 }
          ];
          setMeasurements(sampleHistory);
        }
      }).catch(console.error);
    }
  }, [userProfile]);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    const hM = height / 100;
    const computedBmi = Math.round((weight / (hM * hM)) * 10) / 10;

    const newRec = {
      userId: userProfile.uid,
      date: new Date().toISOString().split('T')[0],
      weight,
      height,
      bmi: computedBmi,
      bodyFatPercentage: fat,
      chest,
      waist,
      arms
    };

    const id = await saveBodyMeasurement(newRec);
    setMeasurements((prev) => [...prev, { id, ...newRec }].sort((a, b) => a.date.localeCompare(b.date)));
    setShowLogModal(false);
    confetti({ particleCount: 60, spread: 70 });
  };

  const latest = measurements[measurements.length - 1];
  const initial = measurements[0];

  const weightDiff = latest && initial ? Math.round((latest.weight - initial.weight) * 10) / 10 : 0;

  return (
    <div className="space-y-8">
      {/* Top Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Biometrics & Physical Progression
          </span>
          <h2 className="text-3xl font-extrabold text-white">Body Progress Analytics</h2>
        </div>

        <button
          onClick={() => setShowLogModal(true)}
          className="py-2.5 px-4 rounded-xl font-bold text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center gap-2 shadow-md shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" /> Log New Measurement
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Current Weight</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-white font-mono">{latest?.weight || 76.5} kg</span>
            <span className="text-xs font-bold text-emerald-400 font-mono">{weightDiff} kg total</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block mb-1">BMI Index</span>
          <span className="text-3xl font-black text-amber-400 font-mono">{latest?.bmi || 25.0}</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Body Fat %</span>
          <span className="text-3xl font-black text-amber-400 font-mono">{latest?.bodyFatPercentage || 16.2}%</span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Waist Circumference</span>
          <span className="text-3xl font-black text-indigo-400 font-mono">{latest?.waist || 82} cm</span>
        </div>
      </div>

      {/* Chart */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-amber-400" /> Body Weight Progression Over Time (kg)
        </h3>
        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={measurements}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
              />
              <Line type="monotone" dataKey="weight" stroke="#22d3ee" strokeWidth={3} dot={{ fill: '#22d3ee', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Measurement Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-white">Log Today's Body Metrics</h3>
            <form onSubmit={handleLogSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Body Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={fat}
                    onChange={(e) => setFat(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Chest (cm)</label>
                  <input
                    type="number"
                    value={chest}
                    onChange={(e) => setChest(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Waist (cm)</label>
                  <input
                    type="number"
                    value={waist}
                    onChange={(e) => setWaist(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Arms (cm)</label>
                  <input
                    type="number"
                    value={arms}
                    onChange={(e) => setArms(Number(e.target.value))}
                    className="w-full py-2 px-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
