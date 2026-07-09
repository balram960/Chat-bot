// Renders a single chat message bubble. Agent messages support multi-line
// plain text (newlines preserved) and a small avatar; user messages are
// right-aligned indigo bubbles.

import { Bot, User } from 'lucide-react';
import type { ChatMessage as ChatMessageType } from '../types';

interface Props {
  message: ChatMessageType;
}

export function ChatMessage({ message }: Props) {
  const isAgent = message.role === 'agent';

  return (
    <div className={`flex gap-3 ${isAgent ? 'justify-start' : 'justify-end'} animate-fade-in-up`}>
      {isAgent && (
        <div className="flex-shrink-0 mt-0.5">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-sm ring-2 ring-white">
            <Bot className="h-5 w-5 text-white" strokeWidth={2.25} />
          </div>
        </div>
      )}
      <div className={`max-w-[78%] ${isAgent ? '' : 'text-right'}`}>
        <div
          className={
            isAgent
              ? 'inline-block rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm leading-relaxed text-slate-700 shadow-sm ring-1 ring-slate-200/70 whitespace-pre-line text-left'
              : 'inline-block rounded-2xl rounded-tr-md bg-brand-600 px-4 py-3 text-sm leading-relaxed text-white shadow-sm whitespace-pre-line text-left'
          }
        >
          {message.text}
        </div>
        <div className={`mt-1 px-1 text-[11px] text-slate-400 ${isAgent ? 'text-left' : 'text-right'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      {!isAgent && (
        <div className="flex-shrink-0 mt-0.5">
          <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center ring-2 ring-white">
            <User className="h-5 w-5 text-slate-600" strokeWidth={2.25} />
          </div>
        </div>
      )}
    </div>
  );
}
