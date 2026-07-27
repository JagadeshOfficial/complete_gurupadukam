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

// Added optional communication_preferences and extended role
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin' | 'super_admin' | 'purohit' | 'cottage_partner';
  location?: 'Hyderabad' | 'Bengaluru' | 'Chennai' | null;
  communication_preferences?: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
  };
}

// Added optional weightGrams to CartItem for future use
export interface CartItem extends Product {
  quantity: number;
  weightGrams?: number;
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
  status: 'Processing' | 'Shipped' | 'In Transit' | 'Delivered' | 'Cancelled' | 'Cancellation Pending';
  date: string;
}

export interface Proposal {
  id: string;
  proposer_id: string;
  proposer_name: string;
  proposer_location: string;
  action_type: 'edit_stock' | 'edit_product' | 'add_product' | 'add_purohit';
  product_id: string;
  details: any;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface HomeBannerProposal {
  id: string;
  storeName: string;
  submittedBy: string;
  submittedRole: string;
  storeLocation: string;
  title: string;
  tagline: string;
  discountOffer: string;
  badge: string;
  imageUrl: string;
  targetLink: string;
  placementSection: 'hero_slider' | 'store_offers' | 'spotlight_cards';
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  rejectionReason?: string;
}
