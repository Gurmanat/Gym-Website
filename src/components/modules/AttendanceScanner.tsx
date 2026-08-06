import React, { useState, useEffect } from 'react';
import { QrCode, CheckCircle2, ShieldAlert, Search, RefreshCw, UserCheck } from 'lucide-react';
import { recordAttendance, getAllAttendance, getAllUsers } from '../../services/firestore';
import { AttendanceRecord, UserProfile } from '../../types';
import confetti from 'canvas-confetti';

export const AttendanceScanner: React.FC = () => {
  const [qrInput, setQrInput] = useState('');
  const [lastCheckIn, setLastCheckIn] = useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllAttendance().then((res) => {
      setHistory(res.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
    }).catch(console.error);

    getAllUsers().then(setUsers).catch(console.error);
  }, []);

  const handleScanOrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!qrInput.trim()) return;

    // Search user by QR code ID or email
    const matchedUser = users.find(
      (u) => u.qrCodeId?.toLowerCase() === qrInput.trim().toLowerCase() ||
        u.email?.toLowerCase() === qrInput.trim().toLowerCase() ||
        u.displayName?.toLowerCase().includes(qrInput.trim().toLowerCase())
    );

    if (!matchedUser) {
      setError(`No registered member found for QR code / ID: "${qrInput}"`);
      return;
    }

    try {
      const rec: Omit<AttendanceRecord, 'id'> = {
        userId: matchedUser.uid,
        memberName: matchedUser.displayName,
        memberEmail: matchedUser.email,
        planName: 'Half-Yearly VIP',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        type: 'check-in',
        verifiedBy: 'Receptionist QR Scanner'
      };

      const id = await recordAttendance(rec);
      const fullRec = { id, ...rec };
      setLastCheckIn(fullRec);
      setHistory((prev) => [fullRec, ...prev]);
      setQrInput('');
      confetti({ particleCount: 60, spread: 70 });
    } catch (err) {
      console.error(err);
      setError('Failed to record attendance.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Real-Time Door & Turnstile Check-In
          </span>
          <h2 className="text-3xl font-extrabold text-white">QR Code Attendance Scanner</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Scanner Terminal */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <QrCode className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Turnstile Scanner Terminal</h3>
            <p className="text-xs text-slate-400">Scan member mobile QR pass or manually enter member QR ID / Email.</p>
          </div>

          <form onSubmit={handleScanOrSubmit} className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" />
              <input
                type="text"
                required
                placeholder="Scan or enter QR Code ID (e.g. FITHUB-QR-MEMBER-8899)"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>

            {error && <p className="text-xs text-rose-400 font-semibold">{error}</p>}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" /> Verify & Authorize Check-In
            </button>
          </form>

          {/* Instant Verification Feedback */}
          {lastCheckIn && (
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" /> ACCESS GRANTED - MEMBER VERIFIED
              </div>
              <div className="text-xs text-slate-200">
                <span className="font-bold block text-white">{lastCheckIn.memberName}</span>
                <span className="text-slate-400 text-[11px] block">{lastCheckIn.memberEmail}</span>
                <span className="text-emerald-300 text-[11px] font-mono block mt-1">Timestamp: {lastCheckIn.timestamp}</span>
              </div>
            </div>
          )}
        </div>

        {/* Attendance Log Table */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <h3 className="text-base font-bold text-white">Live Attendance Log</h3>
            <span className="text-xs text-slate-400 font-mono">{history.length} Total Check-Ins</span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {history.map((rec) => (
              <div key={rec.id} className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-white block">{rec.memberName}</span>
                  <span className="text-[11px] text-slate-400">{rec.memberEmail}</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-amber-300 font-mono block">{rec.timestamp}</span>
                  <span className="text-[10px] text-slate-500 capitalize">{rec.verifiedBy}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
