import React, { useState, useEffect } from 'react';
import { Star, Award, Calendar, CheckCircle2, UserCheck, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { Trainer } from '../../types';
import { getTrainers, createBooking } from '../../services/firestore';
import { useAuth } from '../../contexts/AuthContext';
import confetti from 'canvas-confetti';

interface TrainersSectionProps {
  onOpenAuth: () => void;
}

export const TrainersSection: React.FC<TrainersSectionProps> = ({ onOpenAuth }) => {
  const { userProfile } = useAuth();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getTrainers().then(setTrainers).catch(console.error);
  }, []);

  const handleBookPTSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onOpenAuth();
      return;
    }
    if (!selectedTrainer || !selectedSlot) return;

    setSubmitting(true);
    try {
      await createBooking({
        userId: userProfile.uid,
        memberName: userProfile.displayName,
        memberEmail: userProfile.email,
        type: 'trainer',
        title: `1-on-1 PT Session with ${selectedTrainer.name}`,
        instructorName: selectedTrainer.name,
        date: new Date().toISOString().split('T')[0],
        timeSlot: selectedSlot,
        status: 'confirmed',
        bookedAt: new Date().toISOString()
      });

      confetti({ particleCount: 60, spread: 70 });
      setBookingSuccess(true);
      setTimeout(() => {
        setBookingSuccess(false);
        setSelectedTrainer(null);
      }, 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="trainers" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
            <Award className="w-3.5 h-3.5" /> Elite Athletic Coaching
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Train with Master <br />
            <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
              Certified Specialists
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Our trainers develop customized hypertrophy, mobility, powerlifting, and nutrition blueprints tailored exclusively to your goals.
          </p>
        </div>

        {/* Trainer Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {trainers.map((trainer) => (
            <motion.div
              key={trainer.id}
              whileHover={{ y: -6 }}
              className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden flex flex-col justify-between group hover:border-slate-700 transition shadow-xl"
            >
              <div>
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={trainer.photoURL}
                    alt={trainer.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/80 px-2.5 py-1 rounded-full text-xs font-bold text-amber-300 border border-amber-500/30 backdrop-blur-md">
                    <Star className="w-3.5 h-3.5 fill-amber-300" /> {trainer.rating}
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">{trainer.name}</h3>
                    <p className="text-xs text-amber-400 font-medium">{trainer.specialization}</p>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{trainer.bio}</p>

                  <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800">
                    <span>Experience: <strong className="text-slate-200">{trainer.experienceYears} Years</strong></span>
                    <span>Slots: <strong className="text-amber-300">{trainer.availableSlots.length} Available</strong></span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  onClick={() => {
                    setSelectedTrainer(trainer);
                    setSelectedSlot(trainer.availableSlots[0] || '');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-slate-900 bg-amber-400 hover:bg-amber-300 transition flex items-center justify-center gap-2 shadow-md shadow-amber-500/20"
                >
                  <Calendar className="w-4 h-4" /> Book 1-on-1 PT Session
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Modal for Booking PT Session */}
        {selectedTrainer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-2">Book Session with {selectedTrainer.name}</h3>
              <p className="text-xs text-slate-400 mb-4">{selectedTrainer.specialization}</p>

              {bookingSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-white">Session Booked!</h4>
                  <p className="text-xs text-slate-400">Your trainer appointment is confirmed for {selectedSlot}.</p>
                </div>
              ) : (
                <form onSubmit={handleBookPTSession} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-2">Select Available Time Slot</label>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedTrainer.availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                            selectedSlot === slot
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedTrainer(null)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
                    >
                      {submitting ? 'Confirming...' : 'Confirm Appointment'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
