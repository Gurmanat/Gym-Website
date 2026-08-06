import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  QrCode,
  Calendar,
  CreditCard,
  Dumbbell,
  Utensils,
  Activity,
  Bell,
  User,
  ShieldCheck,
  Clock,
  Sparkles,
  Download,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { WorkoutModule } from '../modules/WorkoutModule';
import { DietModule } from '../modules/DietModule';
import { ProgressTracker } from '../modules/ProgressTracker';
import { BookingModule } from '../modules/BookingModule';
import { PaymentRecord } from '../../types';
import { getAllPayments } from '../../services/firestore';

interface MemberDashboardProps {
  onOpenQR: () => void;
  onOpenInvoice: (payment: any) => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ onOpenQR, onOpenInvoice }) => {
  const { userProfile, userMembership } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'workout' | 'diet' | 'progress' | 'bookings' | 'payments'>('overview');
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    if (userProfile) {
      // For a real app we would get only this user's payments
      getAllPayments().then(all => {
        setPayments(all.filter(p => p.userId === userProfile.uid));
      }).catch(console.error);
    }
  }, [userProfile]);

  // Days remaining calculation
  const calculateDaysLeft = (): number => {
    if (!userMembership?.expiryDate) return 0;
    const exp = new Date(userMembership.expiryDate).getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((exp - now) / (1000 * 3600 * 24));
    return diff > 0 ? diff : 0;
  };

  const daysLeft = calculateDaysLeft();

  return (
    <div className="space-y-8">
      {/* Sub-header Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 p-2 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'overview'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Overview
          </button>
          <button
            onClick={() => setActiveTab('workout')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'workout'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" /> Workout Routines
          </button>
          <button
            onClick={() => setActiveTab('diet')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'diet'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" /> Diet & Macros
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'progress'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Body Progress
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'bookings'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> Class Bookings
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'payments'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" /> Payments & Invoices
          </button>
        </div>

        <button
          onClick={onOpenQR}
          className="py-2 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-500/20"
        >
          <QrCode className="w-4 h-4" /> View Digital QR Pass
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Welcome Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
                  <Sparkles className="w-3.5 h-3.5" /> VIP Athlete Portal
                </div>
                <h2 className="text-3xl font-black text-white">Welcome back, {userProfile?.displayName}!</h2>
                <p className="text-xs text-slate-400">
                  Your <strong className="text-amber-300">{userMembership?.planName || 'Half-Yearly'}</strong> membership is active and verified.
                </p>
              </div>

              {/* Countdown Card */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-4 min-w-[220px]">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-xl font-mono">
                  {daysLeft}
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Days Remaining</span>
                  <span className="text-[11px] text-slate-400">Valid until {userMembership?.expiryDate || '2026-12-31'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 block">Weekly Gym Check-Ins</span>
              <span className="text-3xl font-black text-white font-mono">4 Sessions</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 block">Assigned Workout</span>
              <span className="text-sm font-bold text-amber-400 line-clamp-1">Hypertrophy Upper Body</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 block">Daily Caloric Target</span>
              <span className="text-3xl font-black text-amber-400 font-mono">2,450 kcal</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 block">Assigned Head Trainer</span>
              <span className="text-sm font-bold text-emerald-400">Marcus Vance</span>
            </div>
          </div>

          {/* Embedded Workout Preview */}
          <WorkoutModule />
        </div>
      )}

      {activeTab === 'workout' && <WorkoutModule />}
      {activeTab === 'diet' && <DietModule />}
      {activeTab === 'progress' && <ProgressTracker />}
      {activeTab === 'bookings' && <BookingModule />}
      
      {activeTab === 'payments' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-400" /> My Payments & Invoices
              </h3>
              <p className="text-xs text-slate-400 mt-1">View your billing history and download receipts.</p>
            </div>
          </div>
          
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Invoice #</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Method</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500 italic bg-slate-900">
                      No payment records found.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-800/50 transition bg-slate-900">
                      <td className="p-4 font-mono">{payment.paymentDate}</td>
                      <td className="p-4 font-mono text-amber-400">{payment.invoiceNumber || '--'}</td>
                      <td className="p-4 font-bold">{payment.planName}</td>
                      <td className="p-4">{payment.paymentMethod}</td>
                      <td className="p-4 text-right font-black font-mono">₹{payment.amount.toLocaleString()}</td>
                      <td className="p-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                          {payment.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => onOpenInvoice(payment)}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 transition"
                        >
                          View Receipt
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
