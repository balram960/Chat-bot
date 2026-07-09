// Modal that displays a generated MOCK RETURN SHIPPING LABEL when the agent
// confirms a return is eligible. Includes a barcode-style strip, return
// address, tracking number, and download/copy actions. Closes on backdrop
// click or Escape.

import { useEffect, useState } from 'react';
import { X, Download, Printer, Check, Package, MapPin, ArrowRight, Truck } from 'lucide-react';
import type { Order } from '../types';

interface Props {
  open: boolean;
  order: Order | null;
  onClose: () => void;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Deterministic pseudo-barcode derived from the tracking number so each label
// looks unique but stable across renders.
function barcodeBars(seed: string): number[] {
  let h = 0;
  const bars: number[] = [];
  for (let i = 0; i < 48; i++) {
    h = (h * 31 + seed.charCodeAt(i % seed.length) + i * 7) >>> 0;
    bars.push(1 + (h % 4));
  }
  return bars;
}

export function ReturnLabelModal({ open, order, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !order) return null;

  const returnTracking = `RET${order.trackingNumber}`;
  const bars = barcodeBars(returnTracking);
  const today = new Date();

  const handleCopy = () => {
    navigator.clipboard?.writeText(returnTracking).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="return-label-title"
    >
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative w-full max-w-lg animate-slide-up">
        <div className="overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-4">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <h2 id="return-label-title" className="text-sm font-semibold">
                  Return Shipping Label
                </h2>
                <p className="text-[11px] text-brand-100">Generated for Order #{order.orderNumber}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Label body */}
          <div className="p-5">
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4">
              {/* From / To */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">From</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">{order.customerName}</p>
                  <p className="text-xs leading-relaxed text-slate-600">{order.shippingAddress}</p>
                </div>
                <div className="border-l border-slate-200 pl-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Ship to</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">Returns Department</p>
                  <p className="text-xs leading-relaxed text-slate-600">
                    500 Fulfillment Pkwy
                    <br />
                    Reno, NV 89501
                  </p>
                </div>
              </div>

              {/* Arrow */}
              <div className="my-3 flex items-center justify-center text-slate-300">
                <span className="h-px flex-1 bg-slate-200" />
                <ArrowRight className="mx-2 h-4 w-4 rotate-90 text-slate-400" />
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Carrier + service */}
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-brand-600" />
                  <span className="text-xs font-medium text-slate-700">{order.carrier}</span>
                </div>
                <span className="text-[11px] text-slate-500">Prepaid · Return Service</span>
              </div>

              {/* Barcode */}
              <div className="mt-3 rounded-lg bg-white p-3 ring-1 ring-slate-200">
                <div className="flex h-12 items-end justify-center gap-px">
                  {bars.map((w, i) => (
                    <span
                      key={i}
                      className="bg-slate-900"
                      style={{ width: `${w}px`, height: '100%' }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-center font-mono text-xs tracking-[0.2em] text-slate-700">
                  {returnTracking}
                </p>
              </div>

              {/* Meta grid */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200">
                  <p className="text-slate-400">Order</p>
                  <p className="mt-0.5 font-medium text-slate-700">#{order.orderNumber}</p>
                </div>
                <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200">
                  <p className="text-slate-400">Weight</p>
                  <p className="mt-0.5 font-medium text-slate-700">2.4 lb</p>
                </div>
                <div className="rounded-lg bg-white p-2 ring-1 ring-slate-200">
                  <p className="text-slate-400">Date</p>
                  <p className="mt-0.5 font-medium text-slate-700">{fmtDate(today.toISOString())}</p>
                </div>
              </div>

              {/* Items being returned */}
              <div className="mt-3 rounded-lg bg-white p-3 ring-1 ring-slate-200">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Returning {order.items.length} item{order.items.length > 1 ? 's' : ''}
                </p>
                <ul className="mt-1.5 space-y-1">
                  {order.items.map((i) => (
                    <li key={i.id} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700">
                        {i.name} <span className="text-slate-400">×{i.quantity}</span>
                      </span>
                      <span className="text-slate-500">${i.price.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                  <span className="text-slate-500">Refund amount</span>
                  <span className="font-semibold text-slate-800">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-brand-50 p-3 ring-1 ring-brand-100">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />
              <p className="text-xs leading-relaxed text-brand-800">
                Pack the items securely, attach this label to the outside of the box, and drop it off at any{' '}
                <span className="font-medium">{order.carrier}</span> location. Your refund will be processed within
                3–5 business days of receipt.
              </p>
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-95"
              >
                <Printer className="h-4 w-4" />
                Print label
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Download className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy tracking'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
