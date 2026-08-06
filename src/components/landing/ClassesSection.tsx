import React, { useState, useEffect } from 'react';
import { Clock, Users, MapPin, Calendar, Sparkles, CheckCircle2, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { GymClass } from '../../types';
import { getGymClasses, createBooking } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

interface ClassesSectionProps {
  onOpenAuth: () => void;
}

export const ClassesSection: React.FC<ClassesSectionProps> = ({ onOpenAuth }) => {
  const { userProfile } = useAuth();
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [bookingClassId, setBookingClassId] = useState<string | null>(null);
  const [bookedIds, setBookedIds] = useState<string[]>([]);

  useEffect(() => {
    getGymClasses().then(setClasses).catch(console.error);
  }, []);

  const categories = ['All', 'HIIT', 'Yoga', 'Strength', 'Cycling', 'CrossFit'];

  const filtered = selectedCategory === 'All'
    ? classes
    : classes.filter(c => c.category === selectedCategory);

  const handleBookClass = async (gymClass: GymClass) => {
    if (!userProfile) {
      onOpenAuth();
      return;
    }

    setBookingClassId(gymClass.id);
    try {
      await createBooking({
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
      });

      setBookedIds((prev) => [...prev, gymClass.id]);
      confetti({ particleCount: 50, spread: 60 });
    } catch (err) {
      console.error('Failed to book class:', err);
    } finally {
      setBookingClassId(null);
    }
  };

  return (
    <section id="classes" className="py-24 bg-slate-900/40 relative border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5" /> High Energy Studio Sessions
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Signature Group Fitness <br />
              <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
                Classes & Schedules
              </span>
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Classes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => {
            const isBooked = bookedIds.includes(c.id);
            const capacityPercent = Math.round((c.enrolledCount / c.capacity) * 100);

            return (
              <motion.div
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition shadow-xl"
              >
                <div>
                  {/* Image Header */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={c.image}
                      alt={c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-amber-400 border border-amber-500/30">
                        {c.category}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/30">
                        {c.level}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-300">
                      <span className="flex items-center gap-1 text-[11px] font-medium bg-slate-900/80 px-2.5 py-1 rounded-lg backdrop-blur-md">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> {c.duration} mins
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-medium bg-slate-900/80 px-2.5 py-1 rounded-lg backdrop-blur-md">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" /> {c.room}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight mb-1">{c.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{c.description}</p>
                    </div>

                    <div className="text-xs space-y-2 pt-2 border-t border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Instructor:</span>
                        <span className="font-semibold text-white">{c.instructorName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Time & Days:</span>
                        <span className="font-semibold text-amber-300">{c.scheduleTime} ({c.days.join(', ')})</span>
                      </div>
                    </div>

                    {/* Capacity Progress */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Enrolled Capacity:</span>
                        <span className="text-slate-200 font-mono font-bold">
                          {c.enrolledCount} / {c.capacity} slots ({capacityPercent}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-blue-500 rounded-full"
                          style={{ width: `${capacityPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 pt-0">
                  {isBooked ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center gap-2 cursor-default"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Reserved Seat Confirmed
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBookClass(c)}
                      disabled={bookingClassId === c.id}
                      className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-md shadow-amber-500/20 flex items-center justify-center gap-2"
                    >
                      {bookingClassId === c.id ? (
                        'Reserving Seat...'
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" /> Reserve Class Seat
                        </>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
