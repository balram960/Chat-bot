// Vertical timeline of order events. Each event has an icon, label,
// description, and timestamp. Pending events are dimmed; the current event
// pulses softly.

import {
  Check,
  Clock,
  Package,
  Truck,
  Home,
  AlertTriangle,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';
import type { TimelineEvent } from '../types';

const ICONS: Record<string, LucideIcon> = {
  check: Check,
  clock: Clock,
  package: Package,
  truck: Truck,
  home: Home,
  alert: AlertTriangle,
  rotate: RotateCcw,
};

interface Props {
  events: TimelineEvent[];
}

export function OrderTimeline({ events }: Props) {
  return (
    <ol className="relative space-y-5 pl-2">
      {events.map((e, i) => {
        const Icon = ICONS[e.icon] ?? Check;
        const isLast = i === events.length - 1;
        const isPending = e.status === 'pending';
        const isCurrent = e.status === 'current';
        return (
          <li key={e.id} className="relative flex gap-3">
            {!isLast && (
              <span
                aria-hidden
                className={`absolute left-[15px] top-7 h-[calc(100%-12px)] w-px ${
                  isPending ? 'bg-slate-200' : 'bg-slate-300'
                }`}
              />
            )}
            <div
              className={`relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ring-2 ring-white transition ${
                isPending
                  ? 'bg-slate-100 text-slate-400'
                  : isCurrent
                    ? 'bg-brand-600 text-white shadow-md animate-pulse-soft'
                    : 'bg-emerald-500 text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className={`flex-1 pt-0.5 ${isPending ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm font-medium ${isPending ? 'text-slate-500' : 'text-slate-800'}`}>
                  {e.label}
                </p>
                <time className="text-[11px] text-slate-400 whitespace-nowrap">
                  {new Date(e.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </time>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{e.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
