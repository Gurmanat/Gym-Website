import React, { useState } from 'react';
import { Dumbbell, Instagram, Facebook, Youtube, Twitter, Send, CheckCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-blue-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-amber-500/20">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                OZMO <span className="text-amber-400 font-light">GYM & SPA</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Jagraon's premier fitness club and spa. Featuring state-of-the-art strength training equipment, steam & sauna facilities, certified coaches, and seamless digital check-in.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a href="#instagram" className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#facebook" className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#youtube" className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="#twitter" className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#plans" className="hover:text-amber-400 transition">Membership Plans</a></li>
              <li><a href="#classes" className="hover:text-amber-400 transition">Class Schedules</a></li>
              <li><a href="#trainers" className="hover:text-amber-400 transition">Personal Trainers</a></li>
              <li><a href="#store" className="hover:text-amber-400 transition">Ozmo Store</a></li>
              <li><a href="#bmi" className="hover:text-amber-400 transition">BMI Calculator</a></li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Opening Hours</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex justify-between text-slate-300">
                <span>Mon - Sat:</span>
                <span className="text-amber-400 font-semibold">5:00 AM - 10:00 PM</span>
              </li>
              <li className="flex justify-between text-slate-300">
                <span>Sunday:</span>
                <span className="text-rose-400 font-semibold">Closed</span>
              </li>
              <li className="pt-2 text-[11px] text-slate-500">
                Steam & Spa open daily for active members.
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Newsletter</h4>
            <p className="text-xs text-slate-400 mb-3">Get fitness tips, diet guides & Ozmo offer updates.</p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Enter your email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full py-2 pl-3 pr-10 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 p-1 rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {subscribed && (
                <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Subscribed successfully!
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Ozmo Gym & Spa Jagraon, Jagraon, Punjab 142026. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#privacy" className="hover:text-slate-400 transition">Privacy Policy</a>
            <a href="#terms" className="hover:text-slate-400 transition">Terms of Service</a>
            <a href="#contact" className="hover:text-slate-400 transition">Location & Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
