// Mock database of sample user orders. In a real system this would live in a
// persistent store; here it is an in-memory array mutated by the API routes.

export type OrderStatus =
  | 'Delivered'
  | 'Delivered - Delayed'
  | 'Processing'
  | 'Shipped'
  | 'Return Initiated'
  | 'Return Completed';

export interface TimelineEvent {
  id: string;
  label: string;
  description: string;
  timestamp: string; // ISO string
  status: 'done' | 'current' | 'pending';
  icon: 'check' | 'clock' | 'package' | 'truck' | 'home' | 'alert' | 'rotate';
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

const now = new Date('2026-07-07T10:00:00Z');

const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
const daysAhead = (n: number) => new Date(now.getTime() + n * 86400000).toISOString();

export const orders: Order[] = [
  {
    id: 'ord_1001',
    orderNumber: '1001',
    customerName: 'Alex Morgan',
    status: 'Delivered - Delayed',
    placedAt: daysAgo(9),
    estimatedDelivery: daysAgo(1),
    trackingNumber: '1Z999AA10123456784',
    carrier: 'UPS Ground',
    shippingAddress: '142 Maple Street, Portland, OR 97201',
    returnEligible: true,
    returnEligibleUntil: daysAhead(21),
    total: 248.97,
    items: [
      {
        id: 'it_1',
        name: 'Acoustic Wireless Headphones',
        variant: 'Matte Black',
        quantity: 1,
        price: 179.99,
        image:
          'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
      {
        id: 'it_2',
        name: 'USB-C Fast Charger 65W',
        variant: 'Single Port',
        quantity: 1,
        price: 68.98,
        image:
          'https://images.pexels.com/photos/4526473/pexels-photo-4526473.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
    ],
    timeline: [
      {
        id: 'tl_1',
        label: 'Order placed',
        description: 'We received your order and confirmed payment.',
        timestamp: daysAgo(9),
        status: 'done',
        icon: 'check',
      },
      {
        id: 'tl_2',
        label: 'Payment confirmed',
        description: 'Visa ending in 4242 was charged $248.97.',
        timestamp: daysAgo(9),
        status: 'done',
        icon: 'check',
      },
      {
        id: 'tl_3',
        label: 'Packed at warehouse',
        description: 'Items packed at our Reno fulfillment center.',
        timestamp: daysAgo(8),
        status: 'done',
        icon: 'package',
      },
      {
        id: 'tl_4',
        label: 'Picked up by carrier',
        description: 'UPS Ground received the package.',
        timestamp: daysAgo(7),
        status: 'done',
        icon: 'truck',
      },
      {
        id: 'tl_5',
        label: 'In transit (delayed)',
        description: 'Weather delays reported at the Portland hub.',
        timestamp: daysAgo(3),
        status: 'done',
        icon: 'alert',
      },
      {
        id: 'tl_6',
        label: 'Delivered',
        description: 'Left at front door. Signed for by resident.',
        timestamp: daysAgo(1),
        status: 'current',
        icon: 'home',
      },
    ],
  },
  {
    id: 'ord_1002',
    orderNumber: '1002',
    customerName: 'Alex Morgan',
    status: 'Processing',
    placedAt: daysAgo(1),
    estimatedDelivery: daysAhead(4),
    trackingNumber: 'TBA2738491029',
    carrier: 'Amazon Logistics',
    shippingAddress: '142 Maple Street, Portland, OR 97201',
    returnEligible: false,
    returnEligibleUntil: daysAhead(38),
    total: 129.0,
    items: [
      {
        id: 'it_3',
        name: 'Ceramic Pour-Over Coffee Set',
        variant: 'White, 02 Size',
        quantity: 1,
        price: 54.0,
        image:
          'https://images.pexels.com/photos/2074130/pexels-photo-2074130.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
      {
        id: 'it_4',
        name: 'Specialty Coffee Beans 1lb',
        variant: 'Medium Roast',
        quantity: 1,
        price: 24.0,
        image:
          'https://images.pexels.com/photos/4109743/pexels-photo-4109743.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
      {
        id: 'it_5',
        name: 'Gooseneck Electric Kettle',
        variant: 'Brushed Steel',
        quantity: 1,
        price: 51.0,
        image:
          'https://images.pexels.com/photos/4226799/pexels-photo-4226799.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
    ],
    timeline: [
      {
        id: 'tl_1',
        label: 'Order placed',
        description: 'We received your order and confirmed payment.',
        timestamp: daysAgo(1),
        status: 'done',
        icon: 'check',
      },
      {
        id: 'tl_2',
        label: 'Payment confirmed',
        description: 'Mastercard ending in 0942 was charged $129.00.',
        timestamp: daysAgo(1),
        status: 'done',
        icon: 'check',
      },
      {
        id: 'tl_3',
        label: 'Processing',
        description: 'Items are being picked and packed at our warehouse.',
        timestamp: now.toISOString(),
        status: 'current',
        icon: 'clock',
      },
      {
        id: 'tl_4',
        label: 'Shipped',
        description: 'Estimated pickup by carrier tomorrow.',
        timestamp: daysAhead(1),
        status: 'pending',
        icon: 'truck',
      },
      {
        id: 'tl_5',
        label: 'Out for delivery',
        description: 'Estimated delivery in 4 days.',
        timestamp: daysAhead(4),
        status: 'pending',
        icon: 'home',
      },
    ],
  },
  {
    id: 'ord_1003',
    orderNumber: '1003',
    customerName: 'Alex Morgan',
    status: 'Shipped',
    placedAt: daysAgo(3),
    estimatedDelivery: daysAhead(2),
    trackingNumber: '9400111899223456789',
    carrier: 'USPS Priority',
    shippingAddress: '142 Maple Street, Portland, OR 97201',
    returnEligible: false,
    returnEligibleUntil: daysAhead(33),
    total: 86.5,
    items: [
      {
        id: 'it_6',
        name: 'Linen Throw Blanket',
        variant: 'Sage, 50x60',
        quantity: 1,
        price: 42.5,
        image:
          'https://images.pexels.com/photos/6585598/pexels-photo-6585598.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
      {
        id: 'it_7',
        name: 'Soy Wax Candle 9oz',
        variant: 'Cedar & Sage',
        quantity: 2,
        price: 22.0,
        image:
          'https://images.pexels.com/photos/3270223/pexels-photo-3270223.jpeg?auto=compress&cs=tinysrgb&w=640',
      },
    ],
    timeline: [
      {
        id: 'tl_1',
        label: 'Order placed',
        description: 'We received your order and confirmed payment.',
        timestamp: daysAgo(3),
        status: 'done',
        icon: 'check',
      },
      {
        id: 'tl_2',
        label: 'Packed at warehouse',
        description: 'Items packed at our Phoenix fulfillment center.',
        timestamp: daysAgo(2),
        status: 'done',
        icon: 'package',
      },
      {
        id: 'tl_3',
        label: 'Shipped',
        description: 'USPS Priority picked up the package.',
        timestamp: daysAgo(1),
        status: 'current',
        icon: 'truck',
      },
      {
        id: 'tl_4',
        label: 'Out for delivery',
        description: 'Estimated delivery in 2 days.',
        timestamp: daysAhead(2),
        status: 'pending',
        icon: 'home',
      },
    ],
  },
];

export function findOrderByNumber(orderNumber: string): Order | undefined {
  return orders.find((o) => o.orderNumber === orderNumber);
}

export function initiateReturn(orderNumber: string): Order | undefined {
  const order = findOrderByNumber(orderNumber);
  if (!order) return undefined;
  if (!order.returnEligible) return order;
  order.status = 'Return Initiated';
  order.returnEligible = false;
  order.timeline = [
    ...order.timeline.filter((t) => t.status !== 'pending'),
    {
      id: `tl_ret_${Date.now()}`,
      label: 'Return initiated',
      description: 'A return shipping label has been generated. Drop it off at any carrier location.',
      timestamp: new Date().toISOString(),
      status: 'current',
      icon: 'rotate',
    },
  ];
  return order;
}
