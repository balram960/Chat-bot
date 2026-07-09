// Left pane: the chat interface. Renders the message list with a typing
// indicator and the composer input. Auto-scrolls to the latest message.

import { useEffect, useRef } from 'react';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TypingIndicator } from './TypingIndicator';

interface Props {
  messages: ChatMessageType[];
  isTyping: boolean;
  onSend: (text: string) => void;
}

export function ChatPanel({ messages, isTyping, onSend }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white/70 px-5 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-11 w-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-md ring-2 ring-white">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Aria</h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-emerald-700">
                Online
              </span>
            </div>
            <p className="text-xs text-slate-500">Retail-trained support agent</p>
          </div>
        </div>
        <div className="hidden items-center gap-4 sm:flex">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Secure
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Zap className="h-4 w-4 text-amber-500" />
            Instant
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto scrollbar-thin px-4 py-5 space-y-4">
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))}
        {isTyping && (
          <div className="flex gap-3 animate-fade-in">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-sm ring-2 ring-white">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="rounded-2xl rounded-tl-md bg-white shadow-sm ring-1 ring-slate-200/70">
              <TypingIndicator />
            </div>
          </div>
        )}
      </div>

      <ChatInput onSend={onSend} disabled={isTyping} />
    </div>
  );
}
