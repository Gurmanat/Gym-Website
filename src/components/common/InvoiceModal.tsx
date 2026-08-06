import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { PaymentRecord } from '../../types';

interface InvoiceModalProps {
  payment: PaymentRecord | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ payment, onClose }) => {
  if (!payment) return null;

  const tax = Math.round(payment.amount * 0.18 * 100) / 100;
  const subtotal = Math.round((payment.amount - tax) * 100) / 100;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-slate-100 p-6 md:p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/50 hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="printable-area">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-6 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-blue-600 flex items-center justify-center font-black text-white text-lg">
                OG
              </div>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">Ozmo Gym & Spa Jagraon</h3>
                <p className="text-xs text-slate-400">Jagraon, Punjab 142026, India</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 mb-1">
                GST RECEIPT
              </span>
              <p className="text-xs text-slate-400 font-mono">#{payment.invoiceNumber}</p>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4 bg-slate-800/40 p-4 rounded-xl border border-slate-800 mb-6 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Billed To:</span>
              <span className="font-semibold text-white block">{payment.memberName}</span>
              <span className="text-slate-400">{payment.memberEmail}</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Payment Details:</span>
              <span className="font-semibold text-white block">Date: {payment.paymentDate}</span>
              <span className="text-slate-400">Method: {payment.paymentMethod}</span>
            </div>
          </div>

          {/* Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-300 font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-right">Qty</th>
                  <th className="p-3 text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                <tr>
                  <td className="p-3 font-medium">
                    {payment.planName}
                    {payment.itemsSummary && <span className="block text-[11px] text-slate-400">{payment.itemsSummary}</span>}
                  </td>
                  <td className="p-3 text-right">1</td>
                  <td className="p-3 text-right font-mono">₹{subtotal.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs text-right mb-6 border-b border-slate-800 pb-4">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span className="font-mono text-slate-200">₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>GST Tax (18%):</span>
              <span className="font-mono text-slate-200">₹{tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-slate-800">
              <span>Total Amount Paid:</span>
              <span className="font-mono text-amber-400">₹{payment.amount.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-slate-800/30 p-3 rounded-lg border border-slate-800 mb-6">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            Thank you for staying committed to your fitness journey at Ozmo Gym & Spa Jagraon!
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-xs text-white bg-slate-800 hover:bg-slate-700 transition border border-slate-700"
          >
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <button
            onClick={onClose}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-xs text-slate-950 bg-amber-400 hover:bg-amber-300 transition font-bold"
          >
            Close Invoice
          </button>
        </div>
      </div>
    </div>
  );
};
