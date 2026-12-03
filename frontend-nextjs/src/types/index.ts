export interface Category {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}

export interface Menu {
  id: number;
  category_id: number;
  category?: { id: number; name: string; slug: string };
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image: string | null;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  image: string | null;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Spot {
  id: number;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  maps_url: string | null;
  open_hours: string | null;
  notes: string | null;
  is_open: boolean;
}

export interface CartItem {
  menu: Menu;
  quantity: number;
  notes?: string;
}

export interface OrderItem {
  id: number;
  menu_id: number | null;
  menu_name: string;
  price: number;
  quantity: number;
  subtotal: number;
  notes: string | null;
}

export interface Payment {
  id: number;
  provider: string;
  external_id: string | null;
  payment_type: string;
  amount: number;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  qr_string: string | null;
  qr_url: string | null;
  paid_at: string | null;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string | null;
  notes: string | null;
  total_amount: number;
  status: 'pending_payment' | 'paid' | 'preparing' | 'ready' | 'completed' | 'cancelled' | 'expired';
  expires_at: string | null;
  paid_at: string | null;
  created_at: string;
  spot?: Partial<Spot> | null;
  items?: OrderItem[];
  payment?: Payment | null;
}
export interface Journey {
  id: number;
  year: string;
  badge: string;
  title: string;
  description: string;
  image: string | null;
  sort_order: number;
}