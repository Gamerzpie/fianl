
import { User, Product, Order, Zone, Banner, UserRole, OrderStatus, ShippingMethod, ChatConversation, ChatMessage, Category, Promotion, Area, Address } from './types';

export const mockZones: Zone[] = [
  { id: '1', name: 'Karachi' },
  { id: '2', name: 'Lahore' },
  { id: '3', name: 'Islamabad' },
  { id: '4', name: 'Multan' },
  { id: '5', name: 'Faisalabad' },
  { id: '6', name: 'Peshawar' },
];

export const mockAreas: Area[] = [
    { id: 'area1', name: 'Clifton', zoneId: '1' },
    { id: 'area2', name: 'Gulshan-e-Iqbal', zoneId: '1' },
    { id: 'area3', name: 'DHA', zoneId: '2' },
    { id: 'area4', name: 'Johar Town', zoneId: '2' },
    { id: 'area5', name: 'Model Town', zoneId: '4' },
    { id: 'area6', name: 'Gulgasht Colony', zoneId: '4' },
    { id: 'area7', name: 'D-Ground', zoneId: '5' },
    { id: 'area8', name: 'Hayatabad', zoneId: '6' },
];

export const mockCategories: Category[] = [
  { id: 'cat1', name: 'Electronics', imageUrl: 'https://picsum.photos/seed/electronics/200/200', bannerImageUrl: 'https://picsum.photos/seed/electronics-banner/1200/300' },
  { id: 'cat2', name: 'Groceries', imageUrl: 'https://picsum.photos/seed/groceries/200/200', bannerImageUrl: 'https://picsum.photos/seed/groceries-banner/1200/300' },
  { id: 'cat3', name: 'Fashion', imageUrl: 'https://picsum.photos/seed/fashion/200/200' },
  { id: 'cat4', name: 'Home Appliances', imageUrl: 'https://picsum.photos/seed/appliances/200/200', bannerImageUrl: 'https://picsum.photos/seed/appliances-banner/1200/300' },
];

export const mockUsers: User[] = [
  { id: '1', name: 'Admin Ali', email: 'admin@example.com', password: 'password', role: UserRole.ADMIN, avatar: 'https://picsum.photos/id/1005/200/200', phone: '0300-1234567' },
  { id: '2', name: 'Distributor Vania', email: 'distributor@example.com', password: 'password', role: UserRole.DISTRIBUTOR, avatar: 'https://picsum.photos/id/1011/200/200', zoneId: '1', areaIds: ['area1', 'area2'], phone: '0301-1234567' },
  { id: '3', name: 'Customer Cici', email: 'customer@example.com', password: 'password', role: UserRole.CUSTOMER, avatar: 'https://picsum.photos/id/1025/200/200', phone: '0302-1234567', addresses: [
    { id: 'addr1', streetAddress: 'Main St', houseNo: '123', area: 'Clifton', city: 'Karachi', province: 'Sindh', isDefault: true },
    { id: 'addr2', streetAddress: 'Oak Ave', houseNo: '456', area: 'DHA', city: 'Lahore', province: 'Punjab', isDefault: false },
  ]},
  { id: '4', name: 'Delivery Dan', email: 'delivery@example.com', password: 'password', role: UserRole.DELIVERY, avatar: 'https://picsum.photos/id/1027/200/200', zoneId: '1', areaIds: ['area1'], phone: '0303-1234567' },
  { id: '5', name: 'Distributor Vince', email: 'distributor2@example.com', password: 'password', role: UserRole.DISTRIBUTOR, avatar: 'https://picsum.photos/id/1012/200/200', zoneId: '2', areaIds: ['area3', 'area4'], phone: '0304-1234567' },
];

export const mockProducts: Product[] = [
  { id: '1', name: 'Laptop Pro', description: 'A powerful laptop.', price: 1200, imageUrl: 'https://picsum.photos/id/1/400/300', stock: 10, zoneIds: ['1', '3'], categoryId: 'cat1', msku: 'LP-001-KHI' },
  { id: '2', name: 'Fresh Apples', description: 'Crisp and juicy.', price: 5, imageUrl: 'https://picsum.photos/id/20/400/300', stock: 100, zoneIds: ['1'], categoryId: 'cat2', msku: 'FRT-001-KHI' },
  { id: '3', name: 'Leather Jacket', description: 'Stylish leather jacket.', price: 150, imageUrl: 'https://picsum.photos/id/30/400/300', stock: 20, zoneIds: ['1'], categoryId: 'cat3', msku: 'APP-001-KHI' },
  { id: '4', name: 'Wireless Mouse', description: 'Ergonomic mouse.', price: 25, discountPrice: 20, imageUrl: 'https://picsum.photos/id/40/400/300', stock: 50, zoneIds: ['2'], categoryId: 'cat1', msku: 'ACC-001-LHR' },
  { id: '5', name: 'Organic Bananas', description: 'Sweet and healthy.', price: 3, imageUrl: 'https://picsum.photos/id/50/400/300', stock: 200, zoneIds: ['2'], categoryId: 'cat2', msku: 'FRT-002-LHR' },
  { id: '6', name: 'Denim Jeans', description: 'Comfortable denim.', price: 60, imageUrl: 'https://picsum.photos/id/60/400/300', stock: 30, zoneIds: ['2', '3'], categoryId: 'cat3', msku: 'APP-002-LHR' },
  { id: '7', name: 'Smart TV', description: '4K Ultra HD.', price: 800, imageUrl: 'https://picsum.photos/id/70/400/300', stock: 15, zoneIds: ['1'], assignedDeliveryManId: '4', categoryId: 'cat1', msku: 'ELC-001-KHI' },
];

export const mockOrders: Order[] = [
  { id: '101', customerId: '3', distributorId: '2', deliveryManId: '4', items: [{ productId: '1', quantity: 1, price: 1200 }, { productId: '2', quantity: 2, price: 5 }], total: 1210, status: OrderStatus.DELIVERED, orderDate: '2023-10-26', deliveryAddress: '123 Main St, Clifton, Karachi, Sindh', deliveryDate: new Date().toISOString() },
  { id: '102', customerId: '3', distributorId: '5', deliveryManId: '4', items: [{ productId: '4', quantity: 1, price: 25 }], total: 25, status: OrderStatus.OUT_FOR_DELIVERY, orderDate: '2023-10-27', deliveryAddress: '456 Oak Ave, DHA, Lahore, Punjab' },
  { id: '103', customerId: '3', distributorId: '2', items: [{ productId: '3', quantity: 1, price: 150 }], total: 150, status: OrderStatus.PENDING, orderDate: '2023-10-28', deliveryAddress: '789 Pine Ln, Gulshan-e-Iqbal, Karachi, Sindh' },
  { id: '104', customerId: '3', distributorId: '5', items: [{ productId: '5', quantity: 5, price: 3 }], total: 15, status: OrderStatus.PROCESSING, orderDate: '2023-10-28', deliveryAddress: '321 Elm Rd, Johar Town, Lahore, Punjab' },
  { id: '105', customerId: '3', distributorId: '2', items: [{ productId: '7', quantity: 1, price: 800 }], total: 800, status: OrderStatus.CANCELLED, orderDate: '2023-10-25', deliveryAddress: '654 Maple Dr, Clifton, Karachi, Sindh' },
];

export const mockBanners: Banner[] = [
    {id: '1', imageUrl: 'https://picsum.photos/id/101/1200/400', title: 'Electronics Sale', zoneId: '1', text: 'Up to 50% off!', productId: '1'},
    {id: '2', imageUrl: 'https://picsum.photos/id/102/1200/400', title: 'Fresh Groceries', zoneId: '2', text: 'Delivered to your door.', redirectUrl: '/deals'},
    {id: '3', imageUrl: 'https://picsum.photos/id/103/1200/400', title: 'Fashion Deals', zoneId: '1', text: 'New winter collection.', productId: '3'},
];

export const mockShippingMethods: ShippingMethod[] = [
    { id: '1', title: 'Standard Delivery', duration: '3-5 business days', cost: 10, isDefault: true },
    { id: '2', title: 'Express Delivery', duration: '1-2 business days', cost: 25, isDefault: false },
];

export const mockChatConversations: ChatConversation[] = [
    {
        customerId: '3',
        customerName: 'Customer Cici',
        hasUnreadCustomerMessage: true,
        messages: [
            { id: 'msg1', senderId: '3', receiverId: '1', text: 'Hi, I have a question about my order.', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
            { id: 'msg2', senderId: '1', receiverId: '3', text: 'Hello Cici! How can I help you today?', timestamp: new Date(Date.now() - 1000 * 60 * 4) },
            { id: 'msg3', senderId: '3', receiverId: '1', text: 'I want to know the status of order #103.', timestamp: new Date(Date.now() - 1000 * 60 * 2) },
        ]
    }
];

export const mockPromotions: Promotion[] = [
    {
        id: 'promo1',
        imageUrl: 'https://picsum.photos/seed/promo/400/300'
    }
];
