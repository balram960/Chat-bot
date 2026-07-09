// useChat — manages the conversation with the support agent, including a
// typing indicator while the agent "thinks" and structured actions returned by
// the backend (e.g. show an order, initiate a return).

import { useCallback, useRef, useState } from 'react';
import { sendChatMessage } from '../api';
import type { AgentAction, ChatMessage } from '../types';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'agent',
  text:
    "Hi, I'm Aria — your returns & support assistant. I can track your order, explain delivery status, and start a return if you're eligible. Try typing your order number, like 1001.",
  timestamp: Date.now(),
};

export interface UseChatResult {
  messages: ChatMessage[];
  isTyping: boolean;
  error: string | null;
  send: (text: string) => void;
  clearError: () => void;
}

let idCounter = 1;
const nextId = () => `m_${Date.now()}_${idCounter++}`;

export function useChat(onAction: (action: AgentAction) => void): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMessage: ChatMessage = {
      id: nextId(),
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    setError(null);

    // Simulate a brief "thinking" delay for a more natural feel.
    const minDelay = new Promise<void>((r) => setTimeout(r, 650));
    try {
      const history = [...messages, userMessage].map((m) => ({ role: m.role, text: m.text }));
      const [reply] = await Promise.all([sendChatMessage(trimmed, history), minDelay]);

      const agentMessage: ChatMessage = {
        id: nextId(),
        role: 'agent',
        text: reply.text,
        timestamp: Date.now(),
        actions: reply.actions,
      };
      setMessages((prev) => [...prev, agentMessage]);
      reply.actions.forEach((a) => onActionRef.current(a));
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong. Please try again.';
      setError(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: 'agent',
          text: `I had trouble reaching the server: ${msg}. Please try again in a moment.`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [isTyping, messages]);

  const clearError = useCallback(() => setError(null), []);

  return { messages, isTyping, error, send, clearError };
}
