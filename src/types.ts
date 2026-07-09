// Shared types between the frontend and the (mock) backend API.

export type OrderStatus =
  | 'Delivered'
  | 'Delivered - Delayed'
  | 'Processing'
  | 'Shipped'
  | 'Return Initiated'
  | 'Return Completed';

export type TimelineIcon = 'check' | 'clock' | 'package' | 'truck' | 'home' | 'alert' | 'rotate';
export type TimelineState = 'done' | 'current' | 'pending';

export interface TimelineEvent {
  id: string;
  label: string;
  description: string;
  timestamp: string;
  status: TimelineState;
  icon: TimelineIcon;
}

export interface OrderItem {
  id: string;
  name: string;
  variant: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  placedAt: string;
  estimatedDelivery: string;
  trackingNumber: string;
  carrier: string;
  shippingAddress: string;
  items: OrderItem[];
  total: number;
  returnEligible: boolean;
  returnEligibleUntil: string;
  timeline: TimelineEvent[];
}

export type AgentActionType = 'show_order' | 'initiate_return';

export interface AgentAction {
  type: AgentActionType;
  orderNumber?: string;
}

export interface AgentReply {
  text: string;
  actions: AgentAction[];
}

export type ChatRole = 'user' | 'agent';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  timestamp: number;
  actions?: AgentAction[];
  pending?: boolean;
}
