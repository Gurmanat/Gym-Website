import React, { useState, useEffect } from 'react';
import { UserPlus, QrCode, CreditCard, Search, Printer, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { saveUserProfile, createOrUpdateMembership, createPaymentRecord, getAllUsers, getAllMemberships } from '../../services/firestore';
import { AttendanceScanner } from '../modules/AttendanceScanner';
import { PlanType, UserProfile, UserMembership } from '../../types';
import confetti from 'canvas-confetti';

interface ReceptionistDashboardProps {
  onOpenInvoice: (payment: any) => void;
  onOpenQR: () => void;
}

export const ReceptionistDashboard: React.FC<ReceptionistDashboardProps> = ({ onOpenInvoice, onOpenQR }) => {
  const [activeTab, setActiveTab] = useState<'walkin' | 'attendance' | 'search'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [memberships, setMemberships] = useState<UserMembership[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAllUsers(), getAllMemberships()]).then(([u, m]) => {
      setUsers(u.filter(usr => usr.role === 'member'));
      setMemberships(m);
    }).catch(console.error).finally(() => setIsLoading(false));
  }, []);

  // Walk-in form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [planName, setPlanName] = useState<PlanType>('Half-Yearly');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Credit Card' | 'UPI/QR'>('Cash');
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const planPrices: Record<PlanType, number> = {
    Monthly: 49,
    Quarterly: 129,
    'Half-Yearly': 229,
    Yearly: 399
  };

  const planDurations: Record<PlanType, number> = {
    Monthly: 1,
    Quarterly: 3,
    'Half-Yearly': 6,
    Yearly: 12
  };

  const handleWalkInRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    try {
      const uid = `member-${Date.now()}`;
      const qrCodeId = `FITHUB-QR-${Date.now().toString().slice(-6)}`;

      // 1. Create User Profile
      await saveUserProfile({
        uid,
        email,
        displayName: name,
        role: 'member',
        phone,
        status: 'active',
        qrCodeId,
        createdAt: new Date().toISOString()
      });

      const now = new Date();
      const exp = new Date();
      exp.setMonth(exp.getMonth() + planDurations[planName]);

      // 2. Create Membership
      await createOrUpdateMembership({
        userId: uid,
        userEmail: email,
        userName: name,
        planName,
        price: planPrices[planName],
        purchaseDate: now.toISOString().split('T')[0],
        expiryDate: exp.toISOString().split('T')[0],
        status: 'active',
        qrCodeId,
        freezeCount: 0,
        autoRenew: true
      });

      // 3. Record Payment Invoice
      const paymentData = {
        userId: uid,
        memberName: name,
        memberEmail: email,
        amount: planPrices[planName],
        planName: `${planName} Walk-In Membership Subscription`,
        paymentMethod,
        paymentDate: now.toISOString().split('T')[0],
        invoiceNumber: `INV-RECEPT-${Date.now().toString().slice(-6)}`,
        status: 'Completed' as const
      };

      await createPaymentRecord(paymentData);

      confetti({ particleCount: 70, spread: 70 });
      setRegisteredSuccess(true);
      onOpenInvoice(paymentData);

      setTimeout(() => {
        setRegisteredSuccess(false);
        setName('');
        setEmail('');
        setPhone('');
      }, 5000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Front Desk Operations
          </span>
          <h2 className="text-3xl font-extrabold text-white">Receptionist Terminal</h2>
        </div>

        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${activeTab === 'search' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'}`}
          >
            <Search className="w-4 h-4" /> Fast Search
          </button>
          <button
            onClick={() => setActiveTab('walkin')}
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'walkin' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'}`}
          >
            + Register Walk-In
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2 rounded-lg transition ${activeTab === 'attendance' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'}`}
          >
            QR Scanner
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-64 bg-slate-900 border border-slate-800 rounded-3xl"></div>
          <div className="h-64 bg-slate-900 border border-slate-800 rounded-3xl"></div>
        </div>
      ) : (
        <>
          {activeTab === 'search' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Search className="w-5 h-5 text-amber-400" /> Fast Member Lookup
            </h3>
            <div className="relative mb-8 max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Name, Phone Number, or Membership ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition"
              />
            </div>

            {searchQuery.trim().length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.filter(u => 
                  u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                  u.phone?.includes(searchQuery) || 
                  u.uid.toLowerCase().includes(searchQuery.toLowerCase())
                ).map(user => {
                  const memberPlan = memberships.find(m => m.userId === user.uid);
                  const isExpired = memberPlan && new Date(memberPlan.expiryDate) < new Date();
                  return (
                    <div key={user.uid} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl font-black text-amber-500">
                          {user.displayName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-base">{user.displayName}</h4>
                          <span className="text-xs text-slate-400 font-mono">{user.phone || 'No Phone'}</span>
                        </div>
                      </div>
                      
                      {memberPlan ? (
                        <div className="space-y-3 mb-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Plan:</span>
                            <span className="font-bold text-white">{memberPlan.planName}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-400">Expiry:</span>
                            <span className={`font-bold ${isExpired ? 'text-rose-400' : 'text-emerald-400'}`}>{memberPlan.expiryDate}</span>
                          </div>
                          {isExpired && (
                            <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                              <AlertTriangle className="w-3.5 h-3.5" /> Membership Expired
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs text-amber-400 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 mb-4 text-center">
                          No active plan found
                        </div>
                      )}

                      <button className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${isExpired || !memberPlan ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'}`}>
                        <CheckCircle2 className="w-4 h-4" /> Check-In Member
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'walkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Registration Form */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-amber-400" /> Walk-In Member Registration & Instant Pass Issue
            </h3>

            {registeredSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Walk-in member registered successfully! Receipt & Pass generated.
              </div>
            )}

            <form onSubmit={handleWalkInRegister} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Jordan Hayes"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="jordan@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Membership Plan</label>
                  <select
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value as PlanType)}
                    className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="Monthly">Monthly ($49)</option>
                    <option value="Quarterly">Quarterly ($129)</option>
                    <option value="Half-Yearly">Half-Yearly ($229)</option>
                    <option value="Yearly">Yearly VIP ($399)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full py-2.5 px-3.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="Cash">Cash at Desk</option>
                    <option value="Credit Card">Credit/Debit Card Terminal</option>
                    <option value="UPI/QR">UPI / Digital QR</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-lg shadow-amber-500/20"
                >
                  Confirm Walk-In & Print Receipt
                </button>
              </div>
            </form>
          </div>

          {/* Quick Summary Card */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-bold text-white">Registration Billing Summary</h3>
            <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Selected Plan:</span>
                <span className="font-bold text-white">{planName} Subscription</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Duration:</span>
                <span className="text-amber-300 font-mono">{planDurations[planName]} Months</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total Amount Due:</span>
                <span className="text-lg font-black text-amber-400 font-mono">${planPrices[planName]}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Upon confirmation, an official tax receipt is generated and an active encrypted QR pass is bound to the member profile for turnstile entry.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <AttendanceScanner />
      )}
        </>
      )}
    </div>
  );
};
