export interface Product {
  id: string;
  name: string;
  description: string;
  price_xof: number;
  stock: number;
  image_urls: string[];
  is_active: boolean;
  features?: string;
  benefits?: string;
  usage?: string;
  category?: string;
}

export interface Variant {
  id: string;
  product_id: string;
  label: string;
  price_xof: number;
  stock: number;
}

export interface CartItem {
  variantId: string;
  productId: string;
  label: string;
  quantity: number;
  price: number;
  image: string;
}

export interface OrderItem {
  variant_id: string;
  label: string;
  quantity: number;
  unit_price_xof: number;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  neighborhood: string;
  address_details: string;
  status: "nouvelle" | "confirmée" | "expédiée" | "livrée" | "annulée";
  total_xof: number;
  items: OrderItem[];
  created_at: string;
}
