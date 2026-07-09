// Two-pane dashboard: chat on the left, Order Profile Tracker on the right.
// The chat agent emits structured actions (show_order / initiate_return) that
// drive the right pane and trigger the return-label modal.

import { useCallback, useRef, useState } from 'react';
import { Headphones, Package, MessageSquare, Sparkles, ShieldCheck } from 'lucide-react';
import { useChat } from './hooks/useChat';
import { useOrder } from './hooks/useOrder';
import { ChatPanel } from './components/ChatPanel';
import { OrderProfileTracker } from './components/OrderProfileTracker';
import { ReturnLabelModal } from './components/ReturnLabelModal';
import type { AgentAction } from './types';

export default function App() {
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnPending, setReturnPending] = useState(false);
  const { order, loading, showOrder, startReturn } = useOrder();

  // When the agent confirms a return, we (1) call the backend to flip the order
  // status to "Return Initiated", then (2) open the shipping-label modal.
  const handleAction = useCallback(
    async (action: AgentAction) => {
      if (action.type === 'show_order' && action.orderNumber) {
        void showOrder(action.orderNumber);
      } else if (action.type === 'initiate_return' && action.orderNumber) {
        setReturnPending(true);
        await startReturn(action.orderNumber);
        setReturnPending(false);
        setReturnModalOpen(true);
      }
    },
    [showOrder, startReturn],
  );

  const { messages, isTyping, send } = useChat(handleAction);
  const layoutRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      {/* Top bar */}
      <header className="z-10 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md ring-2 ring-white">
            <Headphones className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-900 sm:text-base">Return &amp; Support Assistant</h1>
            <p className="hidden text-xs text-slate-500 sm:block">
              Automated returns, tracking, and empathetic support — all in one workspace
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            Live
          </span>
          <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
            Secure session
          </span>
        </div>
      </header>

      {/* Two-pane workspace */}
      <main ref={layoutRef} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left: chat */}
        <section
          className="flex min-h-0 flex-1 flex-col border-b border-slate-200 bg-white lg:border-b-0 lg:border-r"
          aria-label="Support chat"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-2">
            <MessageSquare className="h-3.5 w-3.5 text-brand-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Conversation
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <ChatPanel messages={messages} isTyping={isTyping} onSend={send} />
          </div>
        </section>

        {/* Right: order tracker */}
        <section
          className="flex min-h-0 flex-1 flex-col bg-slate-50/40 lg:max-w-xl xl:max-w-2xl"
          aria-label="Order profile tracker"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
            <Package className="h-3.5 w-3.5 text-brand-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Order Profile Tracker
            </span>
            {order && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Sparkles className="h-3 w-3 text-brand-400" />
                Live
              </span>
            )}
          </div>
          <div className="min-h-0 flex-1 bg-white">
            <OrderProfileTracker
              order={order}
              loading={loading}
              onStartReturn={(n) => {
                setReturnPending(true);
                void startReturn(n).finally(() => setReturnPending(false));
                setReturnModalOpen(true);
              }}
              returnPending={returnPending}
            />
          </div>
        </section>
      </main>

      <ReturnLabelModal open={returnModalOpen} order={order} onClose={() => setReturnModalOpen(false)} />
    </div>
  );
}
