export interface Store {
  id: string;
  name: string;
  location: string;
  owner: string;
  phone: string;
  creditScore: number;
  totalOrders: number;
  lastOrderDate: string;
  paymentHistory: PaymentRecord[];
  riskLevel: 'low' | 'medium' | 'high';
}

export interface Product {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  reorderPoint: number;
  expiryDate: string;
  localPrice: number;
  onlinePrice: number;
  demandForecast: number[];
  supplier: string;
  lastUpdated: string;
}

export interface Order {
  id: string;
  storeId: string;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'in-transit' | 'delivered' | 'cancelled';
  createdAt: string;
  deliveryAddress: string;
  totalAmount: number;
  driverId?: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'overdue';
  daysLate?: number;
}

export interface DeliveryRoute {
  id: string;
  driverId: string;
  driverName: string;
  orders: string[];
  status: 'planned' | 'in-progress' | 'completed';
  totalDistance: number;
  estimatedTime: number;
  currentLocation?: { lat: number; lng: number };
  backhaul?: BackhaulPickup[];
}

export interface BackhaulPickup {
  storeId: string;
  storeName: string;
  items: string[];
  estimatedValue: number;
}

export interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  actions?: MessageAction[];
  language: 'en' | 'hi';
}

export interface MessageAction {
  label: string;
  action: string;
  data?: any;
}