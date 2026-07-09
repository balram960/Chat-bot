// Color-coded status badge for an order. Each status maps to a distinct
// color ramp so the tracker reads at a glance.

import { CheckCircle2, Clock, Truck, Home, AlertTriangle, RotateCcw } from 'lucide-react';
import type { OrderStatus } from '../types';

interface Props {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

const STYLES: Record<OrderStatus, { bg: string; text: string; ring: string; dot: string; icon: typeof Clock }> = {
  Delivered: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  'Delivered - Delayed': {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    dot: 'bg-amber-500',
    icon: AlertTriangle,
  },
  Processing: {
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
    dot: 'bg-sky-500',
    icon: Clock,
  },
  Shipped: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    ring: 'ring-indigo-200',
    dot: 'bg-indigo-500',
    icon: Truck,
  },
  'Return Initiated': {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-200',
    dot: 'bg-rose-500',
    icon: RotateCcw,
  },
  'Return Completed': {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    ring: 'ring-slate-200',
    dot: 'bg-slate-500',
    icon: CheckCircle2,
  },
};

export function OrderStatusBadge({ status, size = 'md' }: Props) {
  const s = STYLES[status];
  const Icon = s.icon;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${s.bg} ${s.text} ${s.ring} ring-1 ${padding} font-medium`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {status}
    </span>
  );
}

export function StatusDot({ status }: { status: OrderStatus }) {
  const s = STYLES[status];
  return <span className={`inline-block h-2 w-2 rounded-full ${s.dot}`} />;
}

export function HomeIcon() {
  return <Home className="h-3.5 w-3.5" />;
}
