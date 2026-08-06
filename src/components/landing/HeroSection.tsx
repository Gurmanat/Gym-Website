import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Flame, Users, Award, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroSectionProps {
  onExplorePlans: () => void;
  onOpenAuth: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExplorePlans, onOpenAuth }) => {
  return (
    <section id="home" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-20 lg:py-28">
      {/* Background Glows & Imagery */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(6,182,212,0.15),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.15),transparent_50%)] pointer-events-none" />
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15 filter grayscale mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80')`
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-8 text-left"
          >
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-amber-500/30 text-amber-300 text-xs font-semibold backdrop-blur-md shadow-lg shadow-amber-500/10">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>PREMIUM FITNESS & SPA IN JAGRAON, PUNJAB</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black tracking-tight text-white leading-[1.05]">
              Transform Your <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">Body.</span><br />
              Transform Your <span className="text-white">Life.</span>
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl font-normal">
              Welcome to Ozmo Gym & Spa Jagraon — Jagraon's premier fitness destination featuring high-end strength platforms, steam & sauna spa facilities, digital QR check-in, expert personal coaching, and customized nutrition plans.
            </p>

            {/* CTA Group */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2.5 py-3.5 px-7 rounded-2xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 transition shadow-xl shadow-amber-500/25 transform hover:-translate-y-0.5"
              >
                <span>Join Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExplorePlans}
                className="flex items-center gap-2 py-3.5 px-6 rounded-2xl font-semibold text-sm text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 backdrop-blur-md transition"
              >
                <span>Explore Memberships</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 max-w-lg">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Digital QR Pass</span>
                  <span className="text-[10px] text-slate-400">Instant Check-In</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Master Trainers</span>
                  <span className="text-[10px] text-slate-400">1-on-1 Guidance</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">4.6★ Google Rating</span>
                  <span className="text-[10px] text-slate-400">76+ Verified Reviews</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Hero Image Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/60 shadow-2xl backdrop-blur-xl group">
              <img
                src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=80"
                alt="Ozmo Gym & Spa Jagraon Arena"
                className="w-full h-[450px] object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              {/* Floating Glass Widget 1 */}
              <div className="absolute top-6 left-6 p-3.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 backdrop-blur-md shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-slate-950 font-black">
                  <Flame className="w-5 h-5 fill-slate-950" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Avg Daily Burn</span>
                  <span className="text-base font-black text-white block">850+ kcal / session</span>
                </div>
              </div>

              {/* Floating Glass Widget 2 */}
              <div className="absolute bottom-6 right-6 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 backdrop-blur-md shadow-xl max-w-xs space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Live Gym Capacity</span>
                  <span className="text-emerald-400 font-bold">42% (Optimal)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full w-[42%] bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full" />
                </div>
                <span className="text-[10px] text-slate-400 block">Mon - Sat: 5:00 AM - 10:00 PM</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
