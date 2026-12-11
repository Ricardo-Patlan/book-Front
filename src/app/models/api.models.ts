export type Role = 'ADMIN' | 'CUSTOMER';

export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'DELIVERED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  address?: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  imageUrl?: string | null;
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  lastPage: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface OrderItem {
  bookId: number;
  title: string;
  quantity: number;
  price: number;
}

export interface OrderReceipt {
  id: string;
  orderId: string;
  receiptUrl: string;
  createdAt: string;
}

export interface Order {
  id: string;
  totalAmount: number;
  totalItems: number;
  status: OrderStatus;
  paid: boolean;
  paidAt: string | null;
  userId: string;
  userEmail: string;
  shippingAddress: string;
  notes: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  orderReceipts: OrderReceipt | null;
}

export interface PaymentSession {
  url: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateOrderResponse {
  order: Order;
  paymentSession: PaymentSession;
}

export interface CartItem {
  bookId: number;
  title: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
}

export const STATUS_NAMES: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  PAID: 'Pagado',
  PROCESSING: 'En proceso',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};
