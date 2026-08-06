import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Dumbbell, Wallet, Users, Apple, Sparkles } from 'lucide-react';

const features = [
  { icon: Users, title: 'Certified Coaches', desc: 'Expert guidance for your fitness journey.' },
  { icon: Dumbbell, title: 'Modern Equipment', desc: 'Top-of-the-line machines and free weights.' },
  { icon: Wallet, title: 'Affordable Memberships', desc: 'Flexible plans that fit your budget.' },
  { icon: ShieldCheck, title: 'Personal Training', desc: 'One-on-one sessions tailored to you.' },
  { icon: Apple, title: 'Nutrition Guidance', desc: 'Custom meal plans for better results.' },
  { icon: Sparkles, title: 'Hygienic Environment', desc: 'Clean, sanitized, and safe workout spaces.' },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="py-24 bg-slate-900 border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-sm font-bold tracking-widest text-amber-500 uppercase mb-3">Why Choose Us</h2>
          <h3 className="text-4xl font-black text-white">The Ozmo Advantage</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-slate-950 border border-slate-800 hover:border-amber-500/30 transition shadow-xl shadow-black/20 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition">
                <feat.icon className="w-7 h-7" />
              </div>
              <h4 className="text-xl font-bold text-white mb-3">{feat.title}</h4>
              <p className="text-slate-400 leading-relaxed text-sm">
                {feat.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
