
export enum UserRole {
  ADMIN = 'ADMIN',
  DISTRIBUTOR = 'DISTRIBUTOR',
  CUSTOMER = 'CUSTOMER',
  DELIVERY = 'DELIVERY',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED',
  RETURN_COMPLETED = 'RETURN_COMPLETED',
}

export enum SystemMode {
    SINGLE_DISTRIBUTOR = 'SINGLE_DISTRIBUTOR',
    MULTI_DISTRIBUTOR = 'MULTI_DISTRIBUTOR',
}

export interface Address {
  id: string;
  streetAddress: string; // Changed from 'street'
  houseNo: string;
  area: string;
  city: string;
  province: string; // New field
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatar: string;
  zoneId?: string;
  areaIds?: string[];
  phone?: string;
  idCardImageUrl?: string;
  licenseImageUrl?: string;
  addresses?: Address[];
}

export interface Zone {
  id: string;
  name: string;
}

export interface Area {
  id: string;
  name: string;
  zoneId: string;
}

export interface Category {
  id: string;
  name: string;
  imageUrl?: string;
  bannerImageUrl?: string;
}

export interface Product {
  id: string;
  name:string;
  description: string;
  price: number;
  discountPrice?: number;
  imageUrl: string;
  stock: number;
  zoneIds: string[];
  categoryId: string; // New field for category
  assignedDeliveryManId?: string;
  rating?: number;
  reviewCount?: number;
  msku?: string; // Master Stock Keeping Unit
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  distributorId?: string;
  deliveryManId?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  orderDate: string; // Keep as string for simplicity with mock data and localStorage
  deliveryAddress: string;
  deliveryPhone?: string;
  deliveryDate?: string;
  returnedItems?: { productId: string; quantity: number }[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  zoneId: string;
  text: string;
  productId?: string;
  redirectUrl?: string;
}

export interface ShippingMethod {
    id: string;
    title: string;
    duration: string;
    cost: number;
    isDefault: boolean;
}

export interface ChatMessage {
    id: string;
    senderId: string;
    receiverId: string;
    text: string;
    timestamp: Date;
}

export interface ChatConversation {
    customerId: string;
    customerName: string;
    messages: ChatMessage[];
    hasUnreadCustomerMessage: boolean;
}

export interface Promotion {
  id: string;
  imageUrl: string;
}

export interface AppData {
  users: User[];
  products: Product[];
  orders: Order[];
  zones: Zone[];
  areas: Area[];
  categories: Category[]; // New field for categories
  banners: Banner[];
  shippingMethods: ShippingMethod[];
  chatConversations: ChatConversation[];
  promotions: Promotion[];
}
