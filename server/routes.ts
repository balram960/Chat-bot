// Express router exposing the support assistant API. All routes are prefixed
// with /api when mounted by the Vite plugin.

import { Router } from 'express';
import { findOrderByNumber, orders } from './db.js';
import { agentRespond, confirmReturn, type AgentReply } from './agent.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'return-support-assistant' });
});

apiRouter.get('/orders', (_req, res) => {
  res.json({ orders });
});

apiRouter.get('/orders/:orderNumber', (req, res) => {
  const order = findOrderByNumber(req.params.orderNumber);
  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }
  res.json({ order });
});

interface ChatRequestBody {
  message?: string;
  history?: { role: string; text: string }[];
}

apiRouter.post('/chat', (req, res) => {
  const { message, history = [] } = (req.body || {}) as ChatRequestBody;
  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'message is required' });
    return;
  }
  const reply: AgentReply = agentRespond(message, history);
  res.json(reply);
});

interface ConfirmReturnBody {
  orderNumber?: string;
}

apiRouter.post('/returns/confirm', (req, res) => {
  const { orderNumber } = (req.body || {}) as ConfirmReturnBody;
  if (!orderNumber) {
    res.status(400).json({ error: 'orderNumber is required' });
    return;
  }
  const reply = confirmReturn(orderNumber);
  res.json(reply);
});
