// Thin API service layer. All calls go to the Express backend mounted under
// /api by the Vite plugin. Functions throw on non-2xx responses so callers can
// surface errors in the UI.

import type { AgentReply, Order } from './types';

const BASE = '/api';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchOrder(orderNumber: string): Promise<Order> {
  const res = await fetch(`${BASE}/orders/${encodeURIComponent(orderNumber)}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await handle<{ order: Order }>(res);
  return data.order;
}

export async function sendChatMessage(
  message: string,
  history: { role: string; text: string }[],
): Promise<AgentReply> {
  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });
  return handle<AgentReply>(res);
}

export async function confirmReturn(orderNumber: string): Promise<AgentReply> {
  const res = await fetch(`${BASE}/returns/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber }),
  });
  return handle<AgentReply>(res);
}
