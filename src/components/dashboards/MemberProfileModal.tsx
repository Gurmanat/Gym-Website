import React, { useState } from 'react';
import { 
  X, User, Mail, Phone, Calendar, Dumbbell, Activity, 
  CreditCard, CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import { UserProfile, UserMembership, PaymentRecord } from '../../types';

interface MemberProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  membership?: UserMembership;
  payments: PaymentRecord[];
  attendance: any[];
}

export function MemberProfileModal({
  isOpen,
  onClose,
  user,
  membership,
  payments,
  attendance
}: MemberProfileModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'payments' | 'workout'>('overview');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex justify-end">
      {/* Slide-in panel from the right */}
      <div className="w-full max-w-2xl bg-slate-950 h-full border-l border-slate-800 flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-800 flex items-start justify-between bg-slate-900">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-950 shadow-xl overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-slate-500" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">{user.displayName}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                  user.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                }`}>
                  {user.status}
                </span>
                <span className="text-xs text-slate-400 font-mono">ID: {user.uid.substring(0, 8).toUpperCase()}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center px-6 sm:px-8 border-b border-slate-800 bg-slate-900 gap-6">
          {[
            { id: 'overview', label: 'Overview', icon: <User className="w-4 h-4" /> },
            { id: 'attendance', label: 'Attendance', icon: <Activity className="w-4 h-4" /> },
            { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
            { id: 'workout', label: 'Workout Plan', icon: <Dumbbell className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 flex items-center gap-2 text-sm font-bold transition border-b-2 ${
                activeTab === tab.id 
                  ? 'border-amber-400 text-amber-400' 
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
          
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-amber-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Email Address</span>
                    <span className="text-sm font-medium text-slate-200">{user.email || 'Not provided'}</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-amber-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Phone Number</span>
                    <span className="text-sm font-medium text-slate-200">{user.phone || 'Not provided'}</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3 sm:col-span-2">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-purple-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Member Since</span>
                    <span className="text-sm font-medium text-slate-200">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Membership Status */}
              <div>
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Current Membership
                </h3>
                {membership ? (
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                      <CreditCard className="w-24 h-24 text-white" />
                    </div>
                    <div className="relative z-10 space-y-4">
                      <div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Active Plan
                        </span>
                        <h4 className="text-2xl font-black text-white mt-3 capitalize">{membership.planName} Pass</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700/50">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Start Date</span>
                          <span className="text-sm text-slate-200 font-mono">{membership.purchaseDate || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Expiry Date</span>
                          <span className="text-sm text-slate-200 font-mono">{membership.expiryDate || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl border border-dashed border-slate-700 text-center space-y-2 bg-slate-900/50">
                    <AlertCircle className="w-6 h-6 text-slate-500 mx-auto" />
                    <p className="text-sm text-slate-400 font-medium">No active membership found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <span className="text-2xl font-black text-white block">24</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Days Present</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <span className="text-2xl font-black text-white block">3</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Days Absent</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <span className="text-2xl font-black text-emerald-400 block">89%</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">Attendance Rate</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-4">Recent Check-ins</h3>
                <div className="space-y-3">
                  {/* Mock attendance data */}
                  {[1, 2, 3, 4, 5].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-white block">Oct {20 - i}, 2023</span>
                          <span className="text-xs text-slate-400">Regular Session</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-mono text-slate-300 block">07:30 AM</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Check In</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PAYMENTS */}
          {activeTab === 'payments' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <h3 className="text-sm font-bold text-white mb-4">Payment History</h3>
              {payments.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-700 rounded-2xl bg-slate-900/50">
                  <p className="text-sm text-slate-500">No payment records found.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {payments.map(payment => (
                    <div key={payment.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-white block capitalize">{payment.planName || 'General'} Payment</span>
                          <span className="text-xs text-slate-400">{payment.paymentDate || 'N/A'}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black text-amber-400 font-mono block">₹{payment.amount.toLocaleString()}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          payment.status === 'Completed' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                        }`}>
                          {payment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: WORKOUT PLAN */}
          {activeTab === 'workout' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-slate-900 border border-indigo-500/20 text-center py-12">
                <Dumbbell className="w-12 h-12 text-indigo-400/50 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">Assigned Workout Plan</h3>
                <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
                  No specific workout plan has been assigned to this member yet. A trainer can create a custom plan for them.
                </p>
                <button className="px-5 py-2.5 rounded-xl bg-indigo-500 text-white font-bold text-sm hover:bg-indigo-600 transition shadow-lg shadow-indigo-500/20">
                  Assign Plan
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
