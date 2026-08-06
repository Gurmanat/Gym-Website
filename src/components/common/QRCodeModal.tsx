import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, ShieldCheck, Calendar, User, Sparkles } from 'lucide-react';
import { UserMembership, UserProfile } from '../../types';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  membership: UserMembership | null;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({ isOpen, onClose, profile, membership }) => {
  if (!isOpen || !profile) return null;

  const qrValue = profile.qrCodeId || `FITHUB-${profile.uid}`;

  const downloadQR = () => {
    const svg = document.getElementById('membership-qr-code');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width + 80;
      canvas.height = img.height + 120;
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FITHUB DIGITAL MEMBER PASS', canvas.width / 2, 40);
        ctx.drawImage(img, 40, 60);
        ctx.font = '14px Inter, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`ID: ${qrValue}`, canvas.width / 2, canvas.height - 30);
      }
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `${profile.displayName.replace(/\s+/g, '_')}_FitHub_Pass.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="relative w-full max-w-md rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 p-6 border border-slate-800 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/50 hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Digital Membership Pass
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-white">FitHub VIP Pass</h3>
          <p className="text-xs text-slate-400 mt-1">Scan at front desk scanner or turnstile for instant entry</p>
        </div>

        {/* Pass Card Visual */}
        <div className="relative rounded-xl bg-gradient-to-tr from-amber-950 via-slate-900 to-indigo-950 p-6 border border-amber-500/30 shadow-inner overflow-hidden mb-6">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-amber-500 to-blue-600 flex items-center justify-center font-black text-white text-sm">
                FH
              </div>
              <div>
                <span className="text-xs font-bold tracking-widest text-white uppercase block">FitHub Club</span>
                <span className="text-[10px] text-amber-400 font-medium">{membership?.planName || 'Standard'} Member</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" /> Active
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-white/95 rounded-xl border border-slate-200 my-2">
            <QRCodeSVG
              id="membership-qr-code"
              value={qrValue}
              size={180}
              level="H"
              includeMargin={true}
            />
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block flex items-center gap-1">
                <User className="w-3 h-3 text-amber-400" /> Member Name
              </span>
              <span className="font-semibold text-white truncate block">{profile.displayName}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block flex items-center gap-1">
                <Calendar className="w-3 h-3 text-amber-400" /> Valid Until
              </span>
              <span className="font-semibold text-amber-300 block">{membership?.expiryDate || '2026-12-31'}</span>
            </div>
          </div>
        </div>

        <button
          onClick={downloadQR}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium text-sm text-slate-900 bg-gradient-to-r from-amber-400 to-blue-500 hover:from-amber-300 hover:to-blue-400 transition shadow-lg shadow-amber-500/20"
        >
          <Download className="w-4 h-4" /> Download Pass to Device
        </button>
      </div>
    </div>
  );
};
