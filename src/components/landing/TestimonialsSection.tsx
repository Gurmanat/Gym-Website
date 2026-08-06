import React, { useState, useEffect } from 'react';
import { Star, Quote, Award } from 'lucide-react';
import { Testimonial } from '../../types';
import { getTestimonials } from '../../services/firestore';

export const TestimonialsSection: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    getTestimonials().then(setTestimonials).catch(console.error);
  }, []);

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
            <Award className="w-3.5 h-3.5" /> Proven Results
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Member Success Stories & <br />
            <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
              Real Transformations
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-slate-900/80 border border-slate-800 p-8 flex flex-col justify-between shadow-xl hover:border-slate-700 transition"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex text-amber-400 gap-1">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  {item.transformation && (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                      {item.transformation}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed italic">"{item.content}"</p>
              </div>

              <div className="flex items-center gap-3 pt-6 border-t border-slate-800/80 mt-6">
                <img
                  src={item.photo}
                  alt={item.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-sm font-bold text-white">{item.name}</h4>
                  <span className="text-[11px] text-slate-400">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
