export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url: string;
  sort_order: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description?: string;
  origin_note?: string;
  image_url?: string;
  sort_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category_id: number | null;
  brand_id: number | null;
  price: number;
  compare_at_price?: number | null;
  sku?: string;
  stock: number;
  material?: string;
  plating?: string;
  dimensions?: string;
  care_instructions?: string;
  description?: string;
  images: string[];
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  is_active: boolean;
  created_at?: string;
  categories?: { id: number; name: string; slug: string } | null;
  brands?: { id: number; name: string; slug: string; origin_note?: string } | null;
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  products: Product;
}

export interface WishlistItem {
  id: number;
  product_id: number;
  products: Product;
}

export interface OrderItemSnapshot {
  product_id: number;
  name: string;
  slug?: string;
  sku?: string;
  price: number;
  quantity: number;
  line_total: number;
  image?: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  postal_code?: string | null;
  payment_method: 'cod' | 'bank_transfer' | 'card_pending';
  payment_status: 'pending' | 'awaiting_verification' | 'paid' | 'refunded';
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  tracking_number?: string | null;
  courier?: string | null;
  subtotal: number;
  discount_code?: string | null;
  discount_amount: number;
  shipping_fee: number;
  total: number;
  notes?: string | null;
  items: OrderItemSnapshot[];
  created_at: string;
  updated_at?: string;
}

export interface DiscountCode {
  id: number;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  min_order: number;
  max_uses?: number | null;
  used_count: number;
  is_active: boolean;
  expires_at?: string | null;
}

export interface ShippingConfig {
  standard_fee: number;
  express_fee: number;
  free_shipping_threshold: number;
  cod_fee: number;
  estimated_days_major: string;
  estimated_days_other: string;
  announcement: string;
}

export interface BrandContactConfig {
  whatsapp_number: string;
  instagram_handle: string;
  instagram_url: string;
  email: string;
  phone_display: string;
  studio_hours: string;
  bank_name: string;
  account_title: string;
  account_number: string;
  iban: string;
}

export interface StoreSettings {
  shipping_config?: ShippingConfig;
  brand_contact?: BrandContactConfig;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  subscribersCount: number;
  unreadMessages: number;
  averageOrderValue: number;
  revenueByCategory: { name: string; revenue: number }[];
  statusCounts: Record<string, number>;
  recentOrders: Order[];
  lowStockProducts: Product[];
}
