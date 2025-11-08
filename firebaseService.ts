
import { ref, get, set, push, update, remove, onValue, Unsubscribe } from "firebase/database";
import { db } from './firebase';
import { User, Product, Order, Zone, Banner, ShippingMethod, ChatConversation, ChatMessage, OrderStatus, Category, Promotion, Area } from './types';
import { mockUsers, mockZones, mockProducts, mockOrders, mockBanners, mockShippingMethods, mockChatConversations, mockCategories, mockPromotions, mockAreas } from './data';

const dbRef = ref(db);

const objectToArray = (obj: any): any[] => {
    if (!obj) return [];
    return Object.keys(obj).map(key => ({
        id: key,
        ...obj[key]
    }));
};

const arrayToObject = (arr: any[]): any => {
    if (!arr) return {};
    return arr.reduce((obj, item) => {
        const { id, ...rest } = item;
        obj[id] = rest;
        return obj;
    }, {});
};

export const listenToData = (path: string, callback: (data: any[]) => void): Unsubscribe => {
    const dataRef = ref(db, path);
    return onValue(dataRef, (snapshot) => {
        if (snapshot.exists()) {
            let data = objectToArray(snapshot.val());
            // Special handling for chat conversations with nested messages
            if (path === 'chatConversations') {
                data.forEach((convo: ChatConversation) => {
                    if (convo.messages) {
                        const messagesArray = objectToArray(convo.messages);
                        convo.messages = messagesArray
                            .filter(Boolean)
                            .map((msg: ChatMessage) => ({...msg, timestamp: new Date(msg.timestamp)}));
                    }
                });
            }
            callback(data);
        } else {
            callback([]); // Path doesn't exist, return empty array
        }
    });
};

export const listenToObject = (path: string, callback: (data: any) => void): Unsubscribe => {
    const dataRef = ref(db, path);
    return onValue(dataRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.val());
        } else {
            callback(null);
        }
    });
};

export const checkAndSeedData = async () => {
    const snapshot = await get(dbRef);
    if (!snapshot.exists()) {
        console.log("No data available, seeding initial data.");
        
        const initialData = {
            users: arrayToObject(mockUsers),
            products: arrayToObject(mockProducts),
            orders: arrayToObject(mockOrders),
            zones: arrayToObject(mockZones),
            areas: arrayToObject(mockAreas),
            categories: arrayToObject(mockCategories), // Seed mock categories
            banners: arrayToObject(mockBanners),
            shippingMethods: arrayToObject(mockShippingMethods),
            chatConversations: arrayToObject(mockChatConversations.map(c => ({...c, customerId: String(c.customerId), messages: arrayToObject(c.messages)}))),
            promotions: arrayToObject(mockPromotions),
        };
        await set(dbRef, initialData);
    }
};

// --- CRUD GENERICS ---
const addItem = async <T extends { id: string }>(path: string, itemData: Omit<T, 'id'>): Promise<T> => {
    const listRef = ref(db, path);
    const newItemRef = push(listRef);
    const newItem = { ...itemData, id: newItemRef.key! } as T;
    const { id, ...dataToSet } = newItem;
    await set(ref(db, `${path}/${id}`), dataToSet);
    return newItem;
};

const updateItem = async <T extends { id: string }>(path: string, item: T): Promise<T> => {
    const { id, ...data } = item;
    await update(ref(db, `${path}/${id}`), data);
    return item;
};

const deleteItem = async (path: string, itemId: string): Promise<void> => {
    await remove(ref(db, `${path}/${itemId}`));
};

// --- USER ---
export const addUser = async (user: Omit<User, 'id' | 'avatar'>): Promise<User> => {
    const newUserRef = push(ref(db, 'users'));
    const newUser: User = { ...user, id: newUserRef.key!, avatar: `https://picsum.photos/seed/${newUserRef.key}/200` };
    const {id, ...userData} = newUser;
    await set(ref(db, `users/${id}`), userData);
    return newUser;
};
export const updateUser = (user: User) => updateItem('users', user);
export const deleteUser = (userId: string) => deleteItem('users', userId);

// --- PRODUCT ---
export const addProduct = (product: Omit<Product, 'id'>) => addItem('products', product);
export const updateProduct = (product: Product) => updateItem('products', product);
export const deleteProduct = (productId: string) => deleteItem('products', productId);

// --- ORDER ---
export const addOrder = async (order: Omit<Order, 'id' | 'orderDate' | 'status'>): Promise<Order> => {
    const newOrderData: Omit<Order, 'id'> = { ...order, orderDate: new Date().toISOString(), status: OrderStatus.PENDING };
    return addItem('orders', newOrderData);
};
export const updateOrder = (order: Order) => updateItem('orders', order);
export const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<Order> => {
    const orderRef = ref(db, `orders/${orderId}`);
    const updates: { status: OrderStatus; deliveryDate?: string } = { status };
    if (status === OrderStatus.DELIVERED) {
      updates.deliveryDate = new Date().toISOString();
    }
    await update(orderRef, updates);
    const snapshot = await get(orderRef);
    return { id: orderId, ...snapshot.val() };
};

// --- ZONE ---
export const addZone = async (zoneName: string): Promise<Zone> => {
    return addItem('zones', { name: zoneName });
};
export const updateZone = (zone: Zone) => updateItem('zones', zone);
export const deleteZone = (zoneId: string) => deleteItem('zones', zoneId);

// --- AREA ---
export const addArea = (area: Omit<Area, 'id'>) => addItem('areas', area);
export const updateArea = (area: Area) => updateItem('areas', area);
export const deleteArea = (areaId: string) => deleteItem('areas', areaId);

// --- CATEGORY ---
export const addCategory = (category: Omit<Category, 'id'>) => addItem('categories', category);
export const updateCategory = (category: Category) => updateItem('categories', category);
export const deleteCategory = (categoryId: string) => deleteItem('categories', categoryId);

// --- PROMOTION ---
export const addPromotion = (promotion: Omit<Promotion, 'id'>) => addItem('promotions', promotion);
export const updatePromotion = (promotion: Promotion) => updateItem('promotions', promotion);
export const deletePromotion = (promotionId: string) => deleteItem('promotions', promotionId);

// --- BANNER ---
export const addBanner = (banner: Omit<Banner, 'id'>) => addItem('banners', banner);
export const updateBanner = (banner: Banner) => updateItem('banners', banner);
export const deleteBanner = (bannerId: string) => deleteItem('banners', bannerId);

// --- SHIPPING METHOD ---
export const addShippingMethod = async (method: Omit<ShippingMethod, 'id'>): Promise<ShippingMethod> => {
    if(method.isDefault) {
        const methodsRef = ref(db, 'shippingMethods');
        const snapshot = await get(methodsRef);
        if (snapshot.exists()) {
            const updates: {[key: string]: any} = {};
            snapshot.forEach(childSnapshot => {
                updates[`${childSnapshot.key}/isDefault`] = false;
            });
            await update(methodsRef, updates);
        }
    }
    return addItem('shippingMethods', method);
};
export const updateShippingMethod = async (updatedMethod: ShippingMethod): Promise<ShippingMethod> => {
     if(updatedMethod.isDefault) {
        const methodsRef = ref(db, 'shippingMethods');
        const snapshot = await get(methodsRef);
        if (snapshot.exists()) {
            const updates: {[key: string]: any} = {};
            snapshot.forEach(childSnapshot => {
                if (childSnapshot.key !== updatedMethod.id) {
                    updates[`${childSnapshot.key}/isDefault`] = false;
                }
            });
            await update(methodsRef, updates);
        }
    }
    return updateItem('shippingMethods', updatedMethod);
};
export const deleteShippingMethod = (methodId: string) => deleteItem('shippingMethods', methodId);

// --- CHAT ---
export const sendMessage = async (customerId: string, message: ChatMessage): Promise<ChatMessage> => {
    const convosRef = ref(db, 'chatConversations');
    const snapshot = await get(convosRef);
    let convoKey: string | null = null;
    if(snapshot.exists()) {
        snapshot.forEach(child => {
            if(child.val().customerId === customerId) {
                convoKey = child.key;
            }
        });
    }

    if (convoKey) {
        const messagesRef = ref(db, `chatConversations/${convoKey}/messages`);
        const newMessageRef = push(messagesRef);
        await set(newMessageRef, {...message, id: newMessageRef.key, timestamp: message.timestamp.toISOString() });
    }
    return message;
};