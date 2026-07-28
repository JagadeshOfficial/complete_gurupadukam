export interface Product {
  id: string;
  name: string;
  nameTe?: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  description: string;
  stock: number;
  badge?: string;
  isOrganic?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin' | 'super_admin' | 'purohit' | 'cottage_partner' | 'hub_manager';
  location?: string | null;
  hub_id?: string | null;
  communication_preferences?: string | { sms: boolean; whatsapp: boolean; email: boolean };
  is_blocked?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  pin_code: string;
  latitude?: number;
  longitude?: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  shiprocketShipmentId?: string;
  shiprocketAwb?: string;
  status: 'Processing' | 'Shipped' | 'In Transit' | 'Delivered';
  date: string;
}

export interface Proposal {
  id: string;
  proposer_id: string;
  proposer_name: string;
  proposer_location: string;
  action_type: 'edit_stock' | 'edit_product' | 'add_product';
  product_id: string;
  details: any;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}
