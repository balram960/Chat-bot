// Right pane: the Order Profile Tracker. Shows the order header (status,
// tracking number, carrier), product images, shipping address, and the live
// timeline. Includes an empty state and a loading skeleton.

import { Copy, MapPin, Package, Truck, Check, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { Order } from '../types';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderTimeline } from './OrderTimeline';

interface Props {
  order: Order | null;
  loading: boolean;
  onStartReturn: (orderNumber: string) => void;
  returnPending: boolean;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function fmtMoney(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function Copyable({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        });
      }}
      className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700 transition hover:text-brand-700"
    >
      {value}
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5 text-slate-400" />}
    </button>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 p-5">
      <div className="h-24 w-full rounded-2xl bg-slate-200/70 animate-pulse" />
      <div className="h-32 w-full rounded-2xl bg-slate-200/70 animate-pulse" />
      <div className="h-48 w-full rounded-2xl bg-slate-200/70 animate-pulse" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 ring-1 ring-slate-200">
        <Package className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-700">No order loaded yet</h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
        Ask Aria for an order number — like <span className="font-medium text-slate-600">"track order 1001"</span> —
        and the live timeline, products, and tracking details will appear here.
      </p>
    </div>
  );
}

export function OrderProfileTracker({ order, loading, onStartReturn, returnPending }: Props) {
  const [copied, setCopied] = useState(false);

  if (loading && !order) return <Skeleton />;
  if (!order) return <EmptyState />;

  const returnWindowDays = Math.max(
    0,
    Math.ceil((new Date(order.returnEligibleUntil).getTime() - Date.now()) / 86400000),
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">Order</span>
              <span className="text-sm font-semibold text-slate-900">#{order.orderNumber}</span>
            </div>
            <h2 className="mt-0.5 text-base font-semibold text-slate-900">{order.customerName}</h2>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-slate-400">Placed</dt>
            <dd className="mt-0.5 font-medium text-slate-700">{fmtDate(order.placedAt)}</dd>
          </div>
          <div>
            <dt className="text-slate-400">Est. delivery</dt>
            <dd className="mt-0.5 font-medium text-slate-700">{fmtDate(order.estimatedDelivery)}</dd>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin">
        {/* Tracking card */}
        <div className="px-5 pt-5">
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Truck className="h-3.5 w-3.5" />
              Tracking
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <Copyable value={order.trackingNumber} />
              <span className="text-xs text-slate-500">{order.carrier}</span>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-white p-2.5 ring-1 ring-slate-200">
              <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
              <p className="text-xs leading-relaxed text-slate-600">{order.shippingAddress}</p>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="px-5 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Items ({order.items.length})
          </h3>
          <ul className="mt-2 space-y-2">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:shadow-sm"
              >
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.variant}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Qty {item.quantity}</span>
                    <span className="text-sm font-semibold text-slate-800">{fmtMoney(item.price)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
            <span className="font-medium text-slate-600">Total</span>
            <span className="font-semibold text-slate-900">{fmtMoney(order.total)}</span>
          </div>
        </div>

        {/* Return eligibility banner */}
        <div className="px-5 pt-5">
          {order.status === 'Return Initiated' ? (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-3.5">
              <RefreshCw className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-600" />
              <div>
                <p className="text-sm font-medium text-rose-800">Return in progress</p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-700">
                  A prepaid shipping label has been generated. Drop off the package at any {order.carrier} location.
                  Refund of {fmtMoney(order.total)} will be processed in 3–5 business days.
                </p>
              </div>
            </div>
          ) : order.returnEligible ? (
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
              <div className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium text-emerald-800">Eligible for return</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-emerald-700">
                    Return window open for {returnWindowDays} more days. Ask Aria to start a return.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={returnPending}
                onClick={() => onStartReturn(order.orderNumber)}
                className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-95 disabled:opacity-60"
              >
                {returnPending ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                Start return
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
              <div>
                <p className="text-sm font-medium text-slate-600">Return not available</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  {order.status === 'Processing'
                    ? 'This order has not shipped yet — returns become available after delivery.'
                    : 'The return window for this order has closed. Contact support for help.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="px-5 py-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Order timeline</h3>
          <OrderTimeline events={order.timeline} />
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-white px-5 py-3">
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(order.trackingNumber).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            });
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Tracking number copied' : 'Copy tracking number'}
        </button>
      </div>
    </div>
  );
}
