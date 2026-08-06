import React from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const handleClick = () => {
    const text = encodeURIComponent('Hello Ozmo Gym & Spa Jagraon! I would like to inquire about membership plans and facilities in Jagraon.');
    window.open(`https://wa.me/919876543210?text=${text}`, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 py-3 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-xl shadow-emerald-500/30 transition-all transform hover:scale-105"
      title="Chat with Ozmo Gym & Spa Jagraon on WhatsApp"
    >
      <MessageCircle className="w-5 h-5 fill-slate-950" />
      <span className="hidden sm:inline">WhatsApp Ozmo Desk</span>
    </button>
  );
};
