// A small rule-based "retail-trained" support agent. It classifies the user's
// intent, looks up order data from the mock database, and returns an empathetic
// reply plus optional structured actions the frontend can render (e.g. a
// return-label modal).

import { findOrderByNumber, initiateReturn, type Order } from './db.js';

export interface AgentAction {
  type: 'show_order' | 'initiate_return';
  orderNumber?: string;
}

export interface AgentReply {
  text: string;
  actions: AgentAction[];
}

const ORDER_REGEX = /\b#?\s*(100[1-9]|10[1-9][0-9])\b/;

function extractOrderNumber(message: string): string | undefined {
  const match = message.match(ORDER_REGEX);
  return match ? match[1] : undefined;
}

function wantsReturn(message: string): boolean {
  return /\b(return|refund|send back|exchange|didn'?t like|broken|defective|wrong item|not satisfied)\b/i.test(
    message,
  );
}

function wantsStatus(message: string): boolean {
  return /\b(where|track|tracking|status|delivery|arrive|when|shipped|delay|delayed)\b/i.test(message);
}

function greeting(message: string): boolean {
  return /^(hi|hello|hey|good (morning|afternoon|evening)|help)\b/i.test(message.trim());
}

function summarizeOrder(order: Order): string {
  const items = order.items.map((i) => `• ${i.name} (${i.variant}) ×${i.quantity}`).join('\n');
  return [
    `Here's what I found for Order #${order.orderNumber}:`,
    `Status: ${order.status}`,
    `Carrier: ${order.carrier} — Tracking ${order.trackingNumber}`,
    `Items:\n${items}`,
    `Total: $${order.total.toFixed(2)}`,
    order.returnEligible
      ? `This order is eligible for return until ${new Date(order.returnEligibleUntil).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.`
      : `This order is not currently eligible for a self-service return.`,
  ].join('\n');
}

export function agentRespond(userMessage: string, conversationHistory: { role: string; text: string }[]): AgentReply {
  const message = userMessage.trim();
  const lower = message.toLowerCase();

  if (greeting(message) && !extractOrderNumber(message)) {
    return {
      text: "Hi there! I'm Aria, your support assistant. I can help you track orders, check delivery status, and start returns. Could you share your order number (e.g. 1001) so I can pull up the details?",
      actions: [],
    };
  }

  if (/\b(thank|thanks|appreciate)\b/i.test(lower)) {
    return {
      text: "You're very welcome! Is there anything else I can help you with — another order, a return, or a delivery question?",
      actions: [],
    };
  }

  const orderNumber = extractOrderNumber(message);
  const order = orderNumber ? findOrderByNumber(orderNumber) : undefined;

  if (!orderNumber) {
    return {
      text: "No problem — to help you I'll need your order number. It looks like 1001, 1002, or 1003. Which order can I look into for you?",
      actions: [],
    };
  }

  if (!order) {
    return {
      text: `I couldn't find an order matching #${orderNumber}. Could you double-check the number? For this demo, try 1001, 1002, or 1003.`,
      actions: [],
    };
  }

  const returning = wantsReturn(message);
  const statusQ = wantsStatus(message);

  if (returning) {
    if (!order.returnEligible) {
      const reason =
        order.status === 'Processing'
          ? "because it hasn't shipped yet"
          : order.status === 'Return Initiated'
            ? 'because a return is already in progress'
            : 'because the return window has closed';
      return {
        text: `I'm sorry — Order #${order.orderNumber} isn't eligible for a self-service return ${reason}. I can still help: would you like me to connect you with a specialist, or check the delivery timeline?`,
        actions: [{ type: 'show_order', orderNumber: order.orderNumber }],
      };
    }
    return {
      text: `Absolutely — I've confirmed Order #${order.orderNumber} is eligible for return. I'll generate a prepaid return shipping label for you now. Once you drop it off at any ${order.carrier} location, your refund will be processed within 3–5 business days. Opening the return label now…`,
      actions: [
        { type: 'show_order', orderNumber: order.orderNumber },
        { type: 'initiate_return', orderNumber: order.orderNumber },
      ],
    };
  }

  if (statusQ || conversationHistory.length <= 2) {
    let text = summarizeOrder(order);
    if (order.status === 'Delivered - Delayed') {
      text += "\n\nI see this order was delayed in transit — I'm sorry about that. Since it's now delivered, you can still request a return within the eligible window. Just let me know!";
    } else if (order.status === 'Processing') {
      text += "\n\nYour order is being prepared at our warehouse and should ship soon. I'll keep an eye on it — is there anything else you'd like to know?";
    } else if (order.status === 'Shipped') {
      text += "\n\nIt's on the way! You can track it with the carrier using the tracking number above. Want me to help with anything else?";
    }
    return {
      text,
      actions: [{ type: 'show_order', orderNumber: order.orderNumber }],
    };
  }

  return {
    text: summarizeOrder(order),
    actions: [{ type: 'show_order', orderNumber: order.orderNumber }],
  };
}

export function confirmReturn(orderNumber: string): AgentReply {
  const order = initiateReturn(orderNumber);
  if (!order) {
    return {
      text: `I couldn't find order #${orderNumber} to start a return. Could you confirm the order number?`,
      actions: [],
    };
  }
  return {
    text: `Your return for Order #${order.orderNumber} is now initiated. The order status has been updated to "Return Initiated" and your prepaid shipping label is ready in the modal. Drop off the package at any ${order.carrier} location — your refund of $${order.total.toFixed(2)} will be processed within 3–5 business days. Is there anything else I can help with?`,
    actions: [{ type: 'show_order', orderNumber: order.orderNumber }],
  };
}
