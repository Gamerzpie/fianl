
import React, { useState, useEffect, createContext, useContext, useCallback, useRef } from 'react';
import { User, UserRole, CartItem, Product, Zone, Order, OrderStatus, Banner, SystemMode, ShippingMethod, ChatConversation, ChatMessage, Category, Promotion, Area } from './types';
import * as api from './firebaseService';

import AuthScreen from './components/AuthScreen';
import CustomerStorefront from './components/CustomerStorefront';
import AdminPanel from './components/AdminPanel';
import VendorPanel from './components/VendorPanel';
import DeliveryPanel from './components/DeliveryPanel';

// --- IndexedDB Cache Service ---
const DB_NAME = 'EBM-Mart-Cache';
const DB_VERSION = 1;
const STORE_NAME = 'keyval';
let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      try {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => {
          request.result.createObjectStore(STORE_NAME);
        };
      } catch (error) {
        reject(error);
      }
    });
  }
  return dbPromise;
}

async function idbSet(key: string, value: any): Promise<void> {
  const db = await getDb();
  const transaction = db.transaction(STORE_NAME, 'readwrite');
  transaction.objectStore(STORE_NAME).put(value, key);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await getDb();
  const transaction = db.transaction(STORE_NAME, 'readonly');
  const request = transaction.objectStore(STORE_NAME).get(key);
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result as T | undefined);
    request.onerror = () => reject(request.error);
  });
}

async function idbClear(): Promise<void> {
    const db = await getDb();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).clear();
    return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}
// --- End IndexedDB Service ---


interface ToastMessage {
  id: number;
  message: string;
}

interface AppContextType {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  currentZone: Zone | null;
  setCurrentZone: (zone: Zone) => void;
  showToast: (message: string) => void;

  users: User[];
  products: Product[];
  orders: Order[];
  zones: Zone[];
  areas: Area[];
  categories: Category[]; // Added categories
  banners: Banner[];
  promotions: Promotion[];
  shippingMethods: ShippingMethod[];
  chatConversations: ChatConversation[];
  systemMode: SystemMode;
  isDataLoaded: boolean;

  getDistributorForZone: (zoneId: string) => User | null;
  getDistributorName: (distributorId: string) => string;

  addUser: (user: Omit<User, 'id' | 'avatar'>) => Promise<User>;
  updateUser: (user: User) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  
  addOrder: (order: Omit<Order, 'id' | 'orderDate' | 'status'>) => Promise<void>;
  updateOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;

  addZone: (zoneName: string) => Promise<void>;
  updateZone: (zone: Zone) => Promise<void>;
  deleteZone: (zoneId: string) => Promise<void>;

  addArea: (area: Omit<Area, 'id'>) => Promise<void>;
  updateArea: (area: Area) => Promise<void>;
  deleteArea: (areaId: string) => Promise<void>;

  addCategory: (category: Omit<Category, 'id'>) => Promise<void>; // Added addCategory
  updateCategory: (category: Category) => Promise<void>; // Added updateCategory
  deleteCategory: (categoryId: string) => Promise<void>; // Added deleteCategory

  addBanner: (banner: Omit<Banner, 'id'>) => Promise<void>;
  updateBanner: (banner: Banner) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;

  addPromotion: (promotion: Omit<Promotion, 'id'>) => Promise<void>;
  updatePromotion: (promotion: Promotion) => Promise<void>;
  deletePromotion: (promotionId: string) => Promise<void>;

  addShippingMethod: (method: Omit<ShippingMethod, 'id'>) => Promise<void>;
  updateShippingMethod: (method: ShippingMethod) => Promise<void>;
  deleteShippingMethod: (methodId: string) => Promise<void>;

  setSystemMode: (mode: SystemMode) => void;
  sendMessage: (customerId: string, message: ChatMessage) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};

const App: React.FC = () => {
  // Use function form of useState to read from localStorage only once at initialization
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('currentUser');
    return stored ? JSON.parse(stored) : null;
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  });
  const [currentZone, setCurrentZoneState] = useState<Zone | null>(() => {
    const stored = localStorage.getItem('currentZone');
    return stored ? JSON.parse(stored) : null;
  });
  const [systemMode, setSystemModeState] = useState<SystemMode>(() => {
    const stored = localStorage.getItem('systemMode');
    return stored ? (stored as SystemMode) : SystemMode.MULTI_DISTRIBUTOR;
  });
  
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Data states - initialized empty, will be populated from IndexedDB cache
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [chatConversations, setChatConversations] = useState<ChatConversation[]>([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const dataLoadedRef = useRef(false);

  // Helper to safely cache data in IndexedDB and handle quota errors
  const setCachedItem = useCallback(async (key: string, data: any) => {
    try {
      await idbSet(key, data);
    } catch (e: any) {
      if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        console.warn(`IndexedDB quota exceeded while trying to set '${key}'. Clearing cache to make space.`);
        
        await idbClear();
        
        try {
          await idbSet(key, data);
        } catch (e2) {
          console.error(`Failed to cache '${key}' in IndexedDB even after clearing.`, e2);
        }
      } else {
        console.error(`Failed to cache '${key}' in IndexedDB:`, e);
      }
    }
  }, []);

  useEffect(() => {
    const loadCacheAndSetupFirebase = async () => {
        // 1. Load data from IndexedDB cache for a fast initial paint
        try {
            const [
                cachedUsers, cachedProducts, cachedOrders, cachedZones, cachedAreas,
                cachedCategories, cachedBanners, cachedPromotions, cachedShippingMethods, cachedChatConversations
            ] = await Promise.all([
                idbGet<User[]>('users'), idbGet<Product[]>('products'), idbGet<Order[]>('orders'),
                idbGet<Zone[]>('zones'), idbGet<Area[]>('areas'), idbGet<Category[]>('categories'),
                idbGet<Banner[]>('banners'), idbGet<Promotion[]>('promotions'), idbGet<ShippingMethod[]>('shippingMethods'),
                idbGet<ChatConversation[]>('chatConversations')
            ]);

            if (cachedUsers) setUsers(cachedUsers);
            if (cachedProducts) setProducts(cachedProducts);
            if (cachedOrders) setOrders(cachedOrders);
            if (cachedZones) setZones(cachedZones);
            if (cachedAreas) setAreas(cachedAreas);
            if (cachedCategories) setCategories(cachedCategories);
            if (cachedBanners) setBanners(cachedBanners);
            if (cachedPromotions) setPromotions(cachedPromotions);
            if (cachedShippingMethods) setShippingMethods(cachedShippingMethods);
            if (cachedChatConversations) setChatConversations(cachedChatConversations);
            
            // If we have cached data, we can render the UI immediately
            if ((cachedProducts && cachedProducts.length > 0) || (cachedUsers && cachedUsers.length > 0)) {
                if (!dataLoadedRef.current) {
                    dataLoadedRef.current = true;
                    setIsDataLoaded(true);
                }
            }
        } catch (error) {
            console.error("Failed to load data from IndexedDB cache:", error);
        }

        // 2. Setup Firebase listeners for live data
        await api.checkAndSeedData();

        const unsubscribers = [
            api.listenToData('users', (data) => { setUsers(data); setCachedItem('users', data); }),
            api.listenToData('products', (data) => {
                setProducts(data);
                setCachedItem('products', data);
                if (!dataLoadedRef.current) {
                    dataLoadedRef.current = true;
                    setIsDataLoaded(true);
                }
            }),
            api.listenToData('orders', (data) => { setOrders(data); setCachedItem('orders', data); }),
            api.listenToData('zones', (data) => {
                setZones(data);
                setCachedItem('zones', data);
                setCurrentZoneState(prevZone => {
                    if (prevZone && data.some(z => z.id === prevZone.id)) {
                        return prevZone;
                    }
                    if (data.length > 0 && !localStorage.getItem('currentZone')) {
                        const newZone = data[0];
                        localStorage.setItem('currentZone', JSON.stringify(newZone));
                        return newZone;
                    }
                    return prevZone || (data.length > 0 ? data[0] : null);
                });
            }),
            api.listenToData('areas', (data) => { setAreas(data); setCachedItem('areas', data); }),
            api.listenToData('categories', (data) => { setCategories(data); setCachedItem('categories', data); }),
            api.listenToData('banners', (data) => { setBanners(data); setCachedItem('banners', data); }),
            api.listenToData('promotions', (data) => { setPromotions(data); setCachedItem('promotions', data); }),
            api.listenToData('shippingMethods', (data) => { setShippingMethods(data); setCachedItem('shippingMethods', data); }),
            api.listenToData('chatConversations', (data) => { setChatConversations(data); setCachedItem('chatConversations', data); }),
        ];

        return () => {
            unsubscribers.forEach(unsubscribe => unsubscribe());
        };
    }
    
    const cleanupPromise = loadCacheAndSetupFirebase();

    return () => {
      cleanupPromise.then(cleanup => cleanup && cleanup());
    };
  }, [setCachedItem]);
  
  useEffect(() => {
    if (currentUser) {
        const latestUserData = users.find(u => u.id === currentUser.id);
        if (latestUserData && JSON.stringify(latestUserData) !== JSON.stringify(currentUser)) {
            login(latestUserData);
        }
    }
  }, [users, currentUser]);

  const login = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    setCart([]);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('cart');
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      let newCart;
      if (existingItem) {
        newCart = prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        newCart = [...prevCart, { ...product, quantity }];
      }
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => {
      const newCart = prevCart.filter(item => item.id !== productId);
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const updateCartItemQuantity = (productId: string, quantity: number) => {
    setCart(prevCart => {
      let newCart;
      if (quantity <= 0) {
        newCart = prevCart.filter(item => item.id !== productId);
      } else {
        newCart = prevCart.map(item =>
          item.id === productId ? { ...item, quantity } : item
        );
      }
      localStorage.setItem('cart', JSON.stringify(newCart));
      return newCart;
    });
  };

  const clearCart = () => { setCart([]); localStorage.removeItem('cart'); };

  const setCurrentZone = (zone: Zone) => {
    setCurrentZoneState(zone);
    localStorage.setItem('currentZone', JSON.stringify(zone));
    setCart([]);
    localStorage.removeItem('cart');
    showToast(`Shopping in ${zone.name}. Cart has been cleared.`);
  };

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 3000);
  }, []);

  // --- ASYNC CRUD Functions ---
  const addUser = async (user: Omit<User, 'id' | 'avatar'>): Promise<User> => { return await api.addUser(user); };
  const updateUser = async (user: User) => { await api.updateUser(user); };
  const deleteUser = async (userId: string) => { await api.deleteUser(userId); };

  const addProduct = async (product: Omit<Product, 'id'>) => { await api.addProduct(product); };
  const updateProduct = async (product: Product) => { await api.updateProduct(product); };
  const deleteProduct = async (productId: string) => { await api.deleteProduct(productId); };
  
  const addOrder = async (order: Omit<Order, 'id' | 'orderDate' | 'status'>) => { await api.addOrder(order); };
  const updateOrder = async (order: Order) => { await api.updateOrder(order); };
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => { await api.updateOrderStatus(orderId, status); };
  
  const addZone = async (name: string) => { await api.addZone(name); };
  const updateZone = async (zone: Zone) => { await api.updateZone(zone); };
  const deleteZone = async (zoneId: string) => { await api.deleteZone(zoneId); };

  const addArea = async (area: Omit<Area, 'id'>) => { await api.addArea(area); };
  const updateArea = async (area: Area) => { await api.updateArea(area); };
  const deleteArea = async (areaId: string) => { await api.deleteArea(areaId); };

  // Added category CRUD operations
  const addCategory = async (category: Omit<Category, 'id'>) => { await api.addCategory(category); };
  const updateCategory = async (category: Category) => { await api.updateCategory(category); };
  const deleteCategory = async (categoryId: string) => { await api.deleteCategory(categoryId); };

  const addBanner = async (banner: Omit<Banner, 'id'>) => { await api.addBanner(banner); };
  const updateBanner = async (banner: Banner) => { await api.updateBanner(banner); };
  const deleteBanner = async (bannerId: string) => { await api.deleteBanner(bannerId); };

  const addPromotion = async (promotion: Omit<Promotion, 'id'>) => { await api.addPromotion(promotion); };
  const updatePromotion = async (promotion: Promotion) => { await api.updatePromotion(promotion); };
  const deletePromotion = async (promotionId: string) => { await api.deletePromotion(promotionId); };

  const addShippingMethod = async (method: Omit<ShippingMethod, 'id'>) => { await api.addShippingMethod(method); };
  const updateShippingMethod = async (method: ShippingMethod) => { await api.updateShippingMethod(method); };
  const deleteShippingMethod = async (methodId: string) => { await api.deleteShippingMethod(methodId); };
  
  const setSystemMode = (mode: SystemMode) => { setSystemModeState(mode); localStorage.setItem('systemMode', mode); };
  
  const sendMessage = async (customerId: string, message: ChatMessage) => { await api.sendMessage(customerId, message); };
  

  const getDistributorForZone = (zoneId: string): User | null => {
    return users.find(u => u.role === UserRole.DISTRIBUTOR && u.zoneId === zoneId) || null;
  };
  
  const getDistributorName = (distributorId: string): string => {
    const distributor = users.find(u => u.id === distributorId && u.role === UserRole.DISTRIBUTOR);
    return distributor ? distributor.name : 'N/A';
  };

  const renderPanel = () => {
    if (!currentUser) return <AuthScreen />;
    switch (currentUser.role) {
      case UserRole.ADMIN: return <AdminPanel />;
      case UserRole.DISTRIBUTOR: return <VendorPanel />;
      case UserRole.DELIVERY: return <DeliveryPanel />;
      case UserRole.CUSTOMER: return <CustomerStorefront />;
      default: return <AuthScreen />;
    }
  };

  const contextValue: AppContextType = {
    currentUser, login, logout, cart, addToCart, removeFromCart, updateCartItemQuantity, clearCart, currentZone, setCurrentZone, showToast,
    users, products, orders, zones, areas, categories, banners, promotions,
    shippingMethods, chatConversations, systemMode,
    getDistributorForZone, getDistributorName, addUser, updateUser, deleteUser, addProduct, updateProduct, deleteProduct, addOrder, updateOrder, updateOrderStatus,
    addZone, updateZone, deleteZone,
    addArea, updateArea, deleteArea,
    addCategory, updateCategory, deleteCategory, // Added category CRUD to context
    addBanner, updateBanner, deleteBanner,
    addPromotion, updatePromotion, deletePromotion,
    addShippingMethod, updateShippingMethod, deleteShippingMethod, setSystemMode, sendMessage,
    isDataLoaded,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {(() => {
        // This logic replaces the early returns to ensure everything is rendered within the provider
        if (!isDataLoaded && !currentUser) {
          // On first load with no user, show login screen immediately, which was the original intent.
          return <AuthScreen />;
        }
        
        if (!isDataLoaded || (currentUser && !currentZone)) {
          // Show loading screen while data is fetched, or if a logged-in user's zone isn't ready.
          return <div className="min-h-screen flex items-center justify-center bg-gray-100"><p className="text-xl text-gray-600 animate-pulse">Initializing your experience...</p></div>;
        }

        // Once loaded, render the correct panel
        return (
            <div className="min-h-screen">
                {renderPanel()}
            </div>
        );
      })()}
      
      <div className="fixed top-5 right-5 z-[100] space-y-2">
        {toasts.map(toast => (
          <div key={toast.id} className="bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-fade-in-out">
            {toast.message}
          </div>
        ))}
      </div>
      <style>{`.animate-fade-in-out { animation: fade-in-out 3s ease-in-out forwards; } @keyframes fade-in-out { 0%, 100% { opacity: 0; transform: translateY(-20px); } 10%, 90% { opacity: 1; transform: translateY(0); }}`}</style>
    </AppContext.Provider>
  );
};

export default App;
