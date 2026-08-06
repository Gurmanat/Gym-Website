import React, { useState } from 'react';
import { HelpCircle, ChevronDown, Sparkles } from 'lucide-react';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does the digital QR membership card work?',
      a: 'Upon registering or renewing a membership, a unique encrypted QR code pass is automatically generated in your member dashboard. Simply open the app or saved PNG pass on your smartphone and scan it at our front desk turnstile for instant check-in.'
    },
    {
      q: 'Can I freeze or temporarily pause my membership?',
      a: 'Yes! Quarterly, Half-Yearly, and Yearly membership plans allow up to 30 to 60 days of membership freezing per subscription period without any administrative fees. You can request a freeze directly from your Member Dashboard.'
    },
    {
      q: 'Are group fitness classes included in all plans?',
      a: 'Unlimited access to all group classes (HIIT, Power Yoga, Spin, CrossFit, and Pilates) is included in Quarterly, Half-Yearly, and Yearly plans. Monthly plan members can purchase individual class passes.'
    },
    {
      q: 'What are the guest pass policies?',
      a: 'Half-Yearly plans include 2 guest passes per month, and Yearly VIP plans offer unlimited guest privileges. Guests must present a photo ID and be accompanied by the primary member.'
    },
    {
      q: 'How do I book personal training or nutrition sessions?',
      a: 'You can browse trainer profiles, check live available time slots, and confirm appointments directly from the Trainers section or your Member Dashboard.'
    }
  ];

  return (
    <section className="py-24 bg-slate-900/40 border-t border-slate-800/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
            <HelpCircle className="w-3.5 h-3.5" /> Frequently Asked Questions
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Everything You Need to <br />
            <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
              Know About FitHub
            </span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full text-left p-6 flex items-center justify-between text-sm font-bold text-white hover:text-amber-400 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-amber-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
