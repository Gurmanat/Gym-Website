import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Users, CheckCircle2, XCircle, Plus, UserCheck } from 'lucide-react';
import { ClassBooking, GymClass, Trainer } from '../../types';
import { getUserBookings, getGymClasses, getTrainers, createBooking, updateBookingStatus } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

export const BookingModule: React.FC = () => {
  const { userProfile } = useAuth();
  const [bookings, setBookings] = useState<ClassBooking[]>([]);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [activeTab, setActiveTab] = useState<'my-bookings' | 'book-new'>('my-bookings');
  const [bookingType, setBookingType] = useState<'class' | 'trainer' | 'nutrition'>('class');

  useEffect(() => {
    if (userProfile) {
      getUserBookings(userProfile.uid).then(setBookings).catch(console.error);
    }
    getGymClasses().then(setClasses).catch(console.error);
    getTrainers().then(setTrainers).catch(console.error);
  }, [userProfile]);

  const handleCancelBooking = async (id: string) => {
    await updateBookingStatus(id, 'cancelled');
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)));
  };

  const handleQuickBookClass = async (gymClass: GymClass) => {
    if (!userProfile) return;
    const newB: Omit<ClassBooking, 'id'> = {
      userId: userProfile.uid,
      memberName: userProfile.displayName,
      memberEmail: userProfile.email,
      type: 'class',
      title: gymClass.title,
      instructorName: gymClass.instructorName,
      date: new Date().toISOString().split('T')[0],
      timeSlot: gymClass.scheduleTime,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
      room: gymClass.room
    };
    const id = await createBooking(newB);
    setBookings((prev) => [{ id, ...newB }, ...prev]);
    confetti({ particleCount: 50, spread: 60 });
    setActiveTab('my-bookings');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Studio Classes & Personal Training
          </span>
          <h2 className="text-3xl font-extrabold text-white">Class & Trainer Bookings</h2>
        </div>

        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('my-bookings')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'my-bookings' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'
            }`}
          >
            My Reserved Sessions ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('book-new')}
            className={`px-4 py-2 rounded-lg transition ${
              activeTab === 'book-new' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400 hover:text-white'
            }`}
          >
            + Book New Session
          </button>
        </div>
      </div>

      {activeTab === 'my-bookings' ? (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-3">
              <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Bookings Yet</h3>
              <p className="text-xs text-slate-400">You haven't reserved any studio classes or trainer sessions yet.</p>
              <button
                onClick={() => setActiveTab('book-new')}
                className="py-2.5 px-5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
              >
                Explore Class Schedule
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className={`p-5 rounded-2xl border transition ${
                    b.status === 'cancelled'
                      ? 'bg-rose-950/10 border-rose-900/30 opacity-60'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-amber-400 block mb-1">
                        {b.type} session
                      </span>
                      <h4 className="text-base font-bold text-white">{b.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Instructor: {b.instructorName}</p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-amber-400" /> {b.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" /> {b.timeSlot}
                    </span>
                  </div>

                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(b.id)}
                      className="mt-3 w-full py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/40 text-rose-400 text-[11px] font-semibold border border-rose-900/50 transition"
                    >
                      Cancel Reservation
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {classes.map((c) => (
            <div key={c.id} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">{c.category}</span>
              <h3 className="text-lg font-bold text-white">{c.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>
              <div className="text-xs text-slate-300 space-y-1 font-mono">
                <div>Instructor: {c.instructorName}</div>
                <div>Schedule: {c.scheduleTime}</div>
                <div>Room: {c.room}</div>
              </div>

              <button
                onClick={() => handleQuickBookClass(c)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" /> Book This Class
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
