import React, { useState } from 'react';
import { Check, QrCode, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { INITIAL_MEMBERSHIP_PLANS } from '../../lib/seedData';
import { PlanType } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { createOrUpdateMembership, createPaymentRecord } from '../../services/firestore';
import confetti from 'canvas-confetti';

interface MembershipPlansProps {
  onOpenAuth?: () => void;
  onOpenQR?: () => void;
  onSelectPlan?: (planName: string) => void;
}

export const MembershipPlans: React.FC<MembershipPlansProps> = ({ onOpenAuth, onOpenQR, onSelectPlan }) => {
  const { userProfile, userMembership, refreshProfileAndMembership } = useAuth();
  const [purchasingPlan, setPurchasingPlan] = useState<string | null>(null);

  const handleSelectPlan = async (planName: PlanType, price: number, durationMonths: number) => {
    if (!userProfile) {
      onOpenAuth?.();
      return;
    }

    setPurchasingPlan(planName);
    try {
      const now = new Date();
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + durationMonths);

      const membershipData = {
        userId: userProfile.uid,
        userEmail: userProfile.email,
        userName: userProfile.displayName,
        planName,
        price,
        purchaseDate: now.toISOString().split('T')[0],
        expiryDate: expiry.toISOString().split('T')[0],
        status: 'active' as const,
        qrCodeId: userProfile.qrCodeId || `OZMO-QR-${userProfile.uid.substring(0, 8).toUpperCase()}`,
        freezeCount: 0,
        autoRenew: true
      };

      await createOrUpdateMembership(membershipData);

      // Record invoice payment
      await createPaymentRecord({
        userId: userProfile.uid,
        memberName: userProfile.displayName,
        memberEmail: userProfile.email,
        amount: price,
        planName: `${planName} Membership Subscription`,
        paymentMethod: 'UPI/QR',
        paymentDate: now.toISOString().split('T')[0],
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        status: 'Completed'
      });

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      await refreshProfileAndMembership();
      if (onOpenQR) onOpenQR();
      if (onSelectPlan) onSelectPlan(planName);
    } catch (err) {
      console.error('Failed to process membership purchase:', err);
    } finally {
      setPurchasingPlan(null);
    }
  };

  return (
    <section id="plans" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold border border-amber-500/20">
            <Zap className="w-3.5 h-3.5" /> Transparent Indian Rupee (INR) Rates
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Invest in Your Health with <br />
            <span className="bg-gradient-to-r from-amber-400 to-blue-500 bg-clip-text text-transparent">
              Ozmo Membership Plans
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            No hidden fees. Instant mobile QR pass for turnstile check-in. Razorpay ready for UPI, Cards & Net Banking.
          </p>
        </div>

        {/* Plan Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {INITIAL_MEMBERSHIP_PLANS.map((plan) => {
            const isCurrent = userMembership?.planName === plan.name && userMembership?.status === 'active';
            const isHighlighted = plan.recommended;

            return (
              <motion.div
                key={plan.id}
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2 }}
                className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-8 transition border ${
                  isHighlighted
                    ? 'bg-gradient-to-b from-slate-900 via-amber-950/40 to-slate-950 border-amber-500 shadow-2xl shadow-amber-500/10'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Badge Header */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-blue-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white tracking-tight">{plan.name}</h3>
                    <span className="text-xs text-slate-400 font-medium">{plan.durationMonths} Mo Access</span>
                  </div>

                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-3xl sm:text-4xl font-black text-white font-mono">₹{plan.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-400">/ period</span>
                  </div>

                  <div className="border-t border-slate-800/80 pt-6 space-y-3 mb-8">
                    {plan.benefits.map((benefit, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Purchase Button */}
                <div>
                  {isCurrent ? (
                    <button
                      disabled
                      className="w-full py-3 px-4 rounded-xl font-bold text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center gap-2 cursor-default"
                    >
                      <ShieldCheck className="w-4 h-4" /> Active Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSelectPlan(plan.name, plan.price, plan.durationMonths)}
                      disabled={purchasingPlan === plan.name}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                        isHighlighted
                          ? 'bg-gradient-to-r from-amber-400 to-blue-500 text-slate-950 hover:from-amber-300 hover:to-blue-400 shadow-lg shadow-amber-500/20'
                          : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                      }`}
                    >
                      {purchasingPlan === plan.name ? (
                        'Activating Pass...'
                      ) : (
                        <>
                          <QrCode className="w-4 h-4" /> {userMembership ? 'Upgrade / Renew Plan' : 'Get Membership Pass'}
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
