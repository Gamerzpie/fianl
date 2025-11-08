



import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAppContext } from '../App';
// FIX: Removed 'Settings' as it is not an exported member of '../types'.
import { 
    Product as ProductType, Order, OrderStatus, CartItem, OrderItem, Banner as BannerType, User, ShippingMethod, Category, Promotion, Area, UserRole
} from '../types';
import { 
    LogoutIcon, SearchIcon, ShoppingCartIcon, StarIcon, TrashIcon, CloseIcon, ChevronLeftIcon, GlobeIcon, 
    DashboardIcon, HistoryIcon, UserIcon, BellIcon, CogIcon, OrdersIcon, UsersIcon, MapPinIcon, 
    ChatBubbleIcon, SunIcon, PhoneIcon, HeadsetIcon, FileTextIcon, ShieldCheckIcon, MoreIcon, ChevronRightIcon,
    MinusIcon, CheckCircleIcon, PlusIcon, HomeIcon, CartIcon
} from './common/Icons';

const formatCurrency = (amount: number) => `PKR ${amount.toLocaleString()}`;

// --- SUB-COMPONENTS --- //

const ProductCard: React.FC<{ product: ProductType; onAddToCart: (product: ProductType, quantity: number) => void; onViewProduct: (product: ProductType) => void; }> = ({ product, onAddToCart, onViewProduct }) => {
    const [isAdded, setIsAdded] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const handleAddToCartClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (quantity > 0) {
            onAddToCart(product, quantity);
            setIsAdded(true);
            setTimeout(() => {
                setIsAdded(false);
                setQuantity(1); // Reset quantity
            }, 2000);
        }
    };

    const incrementQuantity = (e: React.MouseEvent) => {
        e.stopPropagation();
        setQuantity(q => q + 1);
    };

    const decrementQuantity = (e: React.MouseEvent) => {
        e.stopPropagation();
        setQuantity(q => (q > 1 ? q - 1 : 1));
    };


    return (
        <div 
            className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 cursor-pointer"
            onClick={() => onViewProduct(product)}
        >
            <div className="relative bg-gray-200">
                <img loading="lazy" src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover" />
                {product.discountPrice && <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs font-bold rounded">SALE</div>}
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-md font-semibold text-gray-800 truncate">{product.name}</h3>
                <div className="mt-2">
                    <span className={`text-lg font-bold ${product.discountPrice ? 'text-red-600' : 'text-gray-800'}`}>{formatCurrency(product.discountPrice || product.price)}</span>
                    {product.discountPrice && <span className="text-sm text-gray-400 line-through ml-2">{formatCurrency(product.price)}</span>}
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="flex items-center" onClick={e => e.stopPropagation()}>
                        <button onClick={decrementQuantity} className="px-2 py-2 border rounded-l-lg hover:bg-gray-100" aria-label="Decrease quantity">
                            <MinusIcon className="w-4 h-4 text-gray-600" />
                        </button>
                        <span className="w-8 text-center border-t border-b font-semibold text-gray-700 select-none py-2">{quantity}</span>
                        <button onClick={incrementQuantity} className="px-2 py-2 border rounded-r-lg hover:bg-gray-100" aria-label="Increase quantity">
                            <PlusIcon className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>
                    <button
                        onClick={handleAddToCartClick}
                        disabled={isAdded}
                        className={`p-3 rounded-full shadow-md transition-all duration-300 transform hover:scale-110 ${
                            isAdded
                                ? 'bg-green-500 text-white cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                        aria-label={isAdded ? "Added to cart" : "Add to cart"}
                    >
                        {isAdded ? (
                            <CheckCircleIcon className="w-5 h-5" />
                        ) : (
                            <ShoppingCartIcon className="w-5 h-5" />
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};


const Section: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
    <section className="mb-12">
        <header className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        </header>
        {children}
    </section>
);

const getStatusColor = (status: OrderStatus) => ({
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [OrderStatus.PROCESSING]: 'bg-blue-100 text-blue-800',
    [OrderStatus.SHIPPED]: 'bg-indigo-100 text-indigo-800',
    [OrderStatus.OUT_FOR_DELIVERY]: 'bg-purple-100 text-purple-800',
    [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
    [OrderStatus.RETURNED]: 'bg-orange-100 text-orange-800',
    [OrderStatus.RETURN_COMPLETED]: 'bg-gray-200 text-gray-800',
}[status] || 'bg-gray-100 text-gray-800');

const ListItem: React.FC<{ icon: React.ReactNode; label: string; notification?: number; onClick?: () => void; }> = ({ icon, label, notification, onClick }) => (
    <button onClick={onClick} className="flex items-center w-full text-left py-3.5 px-4 hover:bg-gray-50 transition-colors duration-200">
      <div className="text-gray-500 mr-4 w-6 h-6">{icon}</div>
      <span className="flex-1 text-gray-800 font-medium text-sm">{label}</span>
      {notification !== undefined && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{notification}</span>}
       <ChevronRightIcon className="w-5 h-5 text-gray-400" />
    </button>
);

// Updated BrandCard for carousel
const BrandCard: React.FC<{ brand: Category | null; isSelected: boolean; onClick: (brandId: string | null) => void; }> = ({ brand, isSelected, onClick }) => {
    const handleCardClick = () => {
        onClick(brand ? brand.id : null);
    };

    const imageClassName = `w-20 h-20 object-cover rounded-full mb-2 mx-auto transition-all duration-300 group-hover:ring-blue-200 ${isSelected ? 'ring-4 ring-offset-2 ring-blue-500' : 'ring-2 ring-transparent'}`;
    const textClassName = `text-sm font-semibold text-center h-10 flex items-center justify-center transition-colors ${isSelected ? 'text-blue-600' : 'text-gray-700'}`;

    return (
        <button
            onClick={handleCardClick}
            className="flex flex-col items-center justify-start p-2 transition-all duration-300 transform hover:scale-105 cursor-pointer w-28 group"
            aria-label={brand ? `Filter by ${brand.name}` : "Show all products"}
        >
            {brand ? (
                <>
                    <img
                        loading="lazy"
                        src={brand.imageUrl || 'https://picsum.photos/seed/category/200/200'}
                        alt={brand.name}
                        className={imageClassName}
                    />
                    <span className={textClassName}>
                        {brand.name}
                    </span>
                </>
            ) : (
                <>
                    <div className={`w-20 h-20 rounded-full mb-2 flex items-center justify-center bg-gray-100 ${imageClassName}`}>
                        <HomeIcon className={`w-10 h-10 ${isSelected ? 'text-blue-600' : 'text-gray-500'}`} />
                    </div>
                    <span className={textClassName}>
                        All Products
                    </span>
                </>
            )}
        </button>
    );
};


// --- VIEWS --- //

const ShopView: React.FC<{
    onViewProduct: (product: ProductType) => void;
    searchTerm: string; // New prop for search term
}> = ({ onViewProduct, searchTerm }) => {
    const { products, banners, categories, addToCart, currentZone } = useAppContext();
    const [currentBanner, setCurrentBanner] = useState(0);
    const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
    const bannerIntervalRef = useRef<number | null>(null);
    const AUTOSLIDE_INTERVAL = 4000;
    
    // Refs and state for brand carousel
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeftStart, setScrollLeftStart] = useState(0);
    const [showScrollButtons, setShowScrollButtons] = useState(false);

    const filteredBanners = currentZone ? banners.filter(b => b.zoneId === currentZone.id) : [];
    
    const productsInCurrentZone = useMemo(() => {
        return currentZone ? products.filter(p => 
            p.zoneIds && p.zoneIds.includes(currentZone.id) && 
            p.name.toLowerCase().includes(searchTerm.toLowerCase())
        ) : [];
    }, [products, currentZone, searchTerm]);

    const allBrandCards = useMemo(() => [
        <BrandCard key="all-products" brand={null} isSelected={selectedBrandId === null} onClick={setSelectedBrandId} />,
        ...categories.map(brand => (
            <BrandCard
                key={brand.id}
                brand={brand}
                isSelected={selectedBrandId === brand.id}
                onClick={setSelectedBrandId}
            />
        ))
    ], [categories, selectedBrandId]);
    
    const selectedCategory = useMemo(() => {
        return selectedBrandId ? categories.find(c => c.id === selectedBrandId) : null;
    }, [selectedBrandId, categories]);

    // --- Brand Carousel Logic ---
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!scrollContainerRef.current) return;
        setIsDragging(true);
        setStartX(e.pageX);
        setScrollLeftStart(scrollContainerRef.current.scrollLeft);
        scrollContainerRef.current.style.cursor = 'grabbing';
    };

    const handleMouseLeaveOrUp = () => {
        if (!scrollContainerRef.current) return;
        setIsDragging(false);
        scrollContainerRef.current.style.cursor = 'grab';
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !scrollContainerRef.current) return;
        e.preventDefault();
        const x = e.pageX;
        const walk = x - startX;
        scrollContainerRef.current.scrollLeft = scrollLeftStart - walk;
    };

    const handleScrollButtons = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };
    
    const checkScrollability = useCallback(() => {
        if (scrollContainerRef.current) {
            const { scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowScrollButtons(scrollWidth > clientWidth);
        }
    }, []);

    useEffect(() => {
        checkScrollability();
        window.addEventListener('resize', checkScrollability);
        return () => window.removeEventListener('resize', checkScrollability);
    }, [checkScrollability, allBrandCards.length]);

    // --- Banner Logic ---
    const nextBanner = useCallback(() => {
        if (filteredBanners.length > 1) {
            setCurrentBanner(prev => (prev === filteredBanners.length - 1 ? 0 : prev + 1));
        }
    }, [filteredBanners.length]);

    const prevBanner = () => {
         if (filteredBanners.length > 1) {
            setCurrentBanner(prev => (prev === 0 ? filteredBanners.length - 1 : prev - 1));
        }
    };
    
    useEffect(() => {
        if (bannerIntervalRef.current) clearInterval(bannerIntervalRef.current);
        if (filteredBanners.length > 0) {
            bannerIntervalRef.current = window.setInterval(nextBanner, AUTOSLIDE_INTERVAL);
        }
        return () => { if (bannerIntervalRef.current) clearInterval(bannerIntervalRef.current); };
    }, [nextBanner, filteredBanners.length]);

    const handleBannerClick = (banner: BannerType) => {
        if (banner.redirectUrl) {
            window.open(banner.redirectUrl, '_blank', 'noopener,noreferrer');
        } else if (banner.productId) {
            const product = products.find(p => p.id === banner.productId);
            if (product) {
                onViewProduct(product);
            }
        }
    };
    
    return (
        <>
            {selectedCategory ? (
                 <section>
                    {selectedCategory.bannerImageUrl && (
                        <div className="mb-8 rounded-xl overflow-hidden shadow-lg animate-fade-in">
                            <img src={selectedCategory.bannerImageUrl} alt={`${selectedCategory.name} Banner`} className="w-full h-auto max-h-64 object-cover" />
                        </div>
                    )}
                    <header className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-gray-800">
                            {selectedCategory.name} Products
                        </h2>
                        <button 
                            onClick={() => setSelectedBrandId(null)} 
                            className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1"
                        >
                            <ChevronLeftIcon className="w-4 h-4" />
                            Back to All Brands
                        </button>
                    </header>
                    {(() => {
                        const brandProducts = productsInCurrentZone.filter(p => p.categoryId === selectedBrandId);
                        return brandProducts.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {brandProducts.map(product => (
                                    <ProductCard key={product.id} product={product} onAddToCart={addToCart} onViewProduct={onViewProduct} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-white rounded-lg shadow-md">
                                <p className="text-gray-500 text-lg">No products available in this brand for {currentZone?.name}{searchTerm && ` matching "${searchTerm}"`}.</p>
                            </div>
                        );
                    })()}
                </section>
            ) : (
                <>
                    {filteredBanners.length > 0 && (
                        <div className="relative mb-8 h-[250px] md:h-[400px] rounded-2xl md:rounded-xl overflow-hidden shadow-xl group animate-fade-in-slow">
                            <div className="flex transition-transform duration-700 ease-in-out h-full" style={{ transform: `translateX(-${currentBanner * 100}%)` }}>
                                {filteredBanners.map((banner) => (
                                    <div key={banner.id} className="w-full flex-shrink-0 relative cursor-pointer" onClick={() => handleBannerClick(banner)}>
                                        <img loading="lazy" src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                            {filteredBanners.length > 1 && (
                                <>
                                    <button onClick={prevBanner} className="absolute top-1/2 left-2 md:left-4 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 hover:bg-white/30">
                                        <ChevronLeftIcon className="w-6 h-6" />
                                    </button>
                                    <button onClick={nextBanner} className="absolute top-1/2 right-2 md:right-4 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 hover:bg-white/30">
                                        <ChevronRightIcon className="w-6 h-6" />
                                    </button>
                                    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex space-x-3 z-10">
                                        {filteredBanners.map((_, index) => (
                                            <button 
                                                key={index} 
                                                onClick={() => setCurrentBanner(index)} 
                                                className={`h-1.5 rounded-full transition-all duration-500 ${currentBanner === index ? 'w-8 bg-white' : 'w-4 bg-white/50 hover:bg-white'}`} 
                                                aria-label={`Go to slide ${index + 1}`}>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    <Section title={'Brands'}>
                        <div 
                            className="relative group"
                        >
                             {showScrollButtons && (
                                <button
                                    onClick={() => handleScrollButtons('left')}
                                    className="absolute top-1/2 left-0 transform -translate-y-1/2 -translate-x-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-white"
                                    aria-label="Scroll left"
                                >
                                    <ChevronLeftIcon className="w-6 h-6 text-gray-800" />
                                </button>
                            )}
                            <div
                                ref={scrollContainerRef}
                                className="flex items-center overflow-x-auto space-x-2 p-2 no-scrollbar"
                                style={{ scrollBehavior: 'smooth', cursor: 'grab' }}
                                onMouseDown={handleMouseDown}
                                onMouseLeave={handleMouseLeaveOrUp}
                                onMouseUp={handleMouseLeaveOrUp}
                                onMouseMove={handleMouseMove}
                            >
                                {allBrandCards.map((card) => (
                                    <div key={card.key} className="flex-shrink-0">{card}</div>
                                ))}
                            </div>
                             {showScrollButtons && (
                                <button
                                    onClick={() => handleScrollButtons('right')}
                                    className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-4 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-white"
                                    aria-label="Scroll right"
                                >
                                    <ChevronRightIcon className="w-6 h-6 text-gray-800" />
                                </button>
                            )}
                        </div>
                    </Section>

                    <div className="space-y-12">
                         {categories.map(brand => {
                            const productsInBrand = productsInCurrentZone.filter(p => p.categoryId === brand.id).slice(0, 4);
                            if (productsInBrand.length === 0) return null;

                            return (
                                <section key={brand.id}>
                                    <header className="flex justify-between items-center mb-4">
                                        <h2 className="text-2xl font-bold text-gray-800">{brand.name}</h2>
                                        <button 
                                            onClick={() => setSelectedBrandId(brand.id)}
                                            className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1"
                                        >
                                            View All <ChevronRightIcon className="w-4 h-4" />
                                        </button>
                                    </header>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {productsInBrand.map(product => (
                                            <ProductCard key={product.id} product={product} onAddToCart={addToCart} onViewProduct={onViewProduct} />
                                        ))}
                                    </div>
                                </section>
                            );
                        })}

                        {productsInCurrentZone.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-lg shadow-md">
                                <p className="text-gray-500 text-lg">No products available in {currentZone?.name}{searchTerm && ` matching "${searchTerm}"`}.</p>
                                <p className="text-gray-400 mt-2">Try adjusting your search or selecting a different city.</p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    );
};


const CartView: React.FC<{onContinueShopping: () => void, onCheckout: () => void}> = ({ onContinueShopping, onCheckout }) => {
    const { cart, removeFromCart, updateCartItemQuantity, shippingMethods } = useAppContext();
    const subtotal = cart.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0);

    const defaultMethod = shippingMethods.find(m => m.isDefault) || shippingMethods[0];
    const shippingCost = cart.length > 0 ? defaultMethod?.cost || 0 : 0;
    const total = subtotal + shippingCost;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Shopping Cart</h2>
            {cart.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                    <p className="text-gray-500 text-lg">Your cart is empty.</p>
                    <button onClick={onContinueShopping} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-blue-700">Continue Shopping</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6 space-y-4">
                        {cart.map(item => (
                            <div key={item.id} className="flex items-center space-x-4 border-b pb-4 last:border-b-0">
                                <img loading="lazy" src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-lg"/>
                                <div className="flex-1">
                                    <h3 className="font-semibold">{item.name}</h3>
                                    <p className="text-sm text-gray-500">Price: {formatCurrency(item.discountPrice || item.price)}</p>
                                </div>
                                <div className="flex items-center border rounded-full">
                                    <button onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)} className="px-3 py-1 text-lg font-bold"><MinusIcon className="h-5 w-5"/></button>
                                    <span className="px-4 py-1">{item.quantity}</span>
                                    <button onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)} className="px-3 py-1 text-lg font-bold"><PlusIcon className="h-5 w-5"/></button>
                                </div>
                                <div className="flex-1 text-right">
                                    <p className="font-semibold">{formatCurrency((item.discountPrice || item.price) * item.quantity)}</p>
                                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm hover:underline mt-1">Remove</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                            <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                            <div className="space-y-2 text-gray-600">
                                <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                                <div className="flex justify-between"><span>Shipping ({defaultMethod?.title})</span><span>{formatCurrency(shippingCost)}</span></div>
                                <div className="flex justify-between border-t pt-2 mt-2 font-bold text-gray-800"><span>Total</span><span>{formatCurrency(total)}</span></div>
                            </div>
                            <button 
                                onClick={onCheckout}
                                className="w-full mt-6 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const CheckoutView: React.FC<{ onBackToCart: () => void; onOrderPlaced: () => void; }> = ({ onBackToCart, onOrderPlaced }) => {
    const { cart, currentUser, addOrder, clearCart, shippingMethods, users, zones, areas, showToast } = useAppContext();
    const [name, setName] = useState(currentUser?.name || '');
    const [phone, setPhone] = useState(currentUser?.phone || '');
    const [city, setCity] = useState('');
    const [area, setArea] = useState('');
    const [streetAddress, setStreetAddress] = useState('');
    const [selectedShipping, setSelectedShipping] = useState<ShippingMethod | undefined>(shippingMethods.find(s => s.isDefault) || shippingMethods[0]);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);

    const subtotal = cart.reduce((sum, item) => sum + (item.discountPrice || item.price) * item.quantity, 0);
    const shippingCost = selectedShipping?.cost || 0;
    const total = subtotal + shippingCost;

    const findAssignments = useCallback((customerCity: string, customerAreaStr: string) => {
        // Step 1: Find matching zone and area from the database based on customer's text input.
        const customerZone = zones.find(z => z.name.toLowerCase() === customerCity.trim().toLowerCase());
        if (!customerZone) {
            return { distributorId: undefined, deliveryManId: undefined };
        }
        
        const customerArea = areas.find(a => a.zoneId === customerZone.id && a.name.toLowerCase() === customerAreaStr.trim().toLowerCase());
        
        const distributors = users.filter(u => u.role === UserRole.DISTRIBUTOR);
        const deliveryMen = users.filter(u => u.role === UserRole.DELIVERY);

        // Step 2: Assign Distributor.
        // Tries to find a distributor for the specific area first, then falls back to the broader city/zone.
        let assignedDistributor: User | undefined = undefined;
        if (customerArea) {
            assignedDistributor = distributors.find(d => d.areaIds?.includes(customerArea.id));
        }
        if (!assignedDistributor) {
            assignedDistributor = distributors.find(d => d.zoneId === customerZone.id);
        }

        if (!assignedDistributor) {
            // No distributor found for this location.
            return { distributorId: undefined, deliveryManId: undefined };
        }

        // Step 3: Assign Delivery Man based on the assigned distributor's location.
        // Tries to find a delivery man for the specific area, then falls back to any delivery man in the distributor's zone.
        let assignedDeliveryManId: string | undefined = undefined;
        const potentialDeliveryMen = deliveryMen.filter(dm => dm.zoneId === assignedDistributor!.zoneId);
        
        if (customerArea) {
            const deliveryManForArea = potentialDeliveryMen.find(dm => dm.areaIds?.includes(customerArea.id));
            if (deliveryManForArea) {
                assignedDeliveryManId = deliveryManForArea.id;
            }
        }
        
        if (!assignedDeliveryManId && potentialDeliveryMen.length > 0) {
            // Fallback: assign the first available delivery person from the zone.
            // A more advanced system could use round-robin or load balancing.
            assignedDeliveryManId = potentialDeliveryMen[0].id;
        }

        return { distributorId: assignedDistributor.id, deliveryManId: assignedDeliveryManId };
    }, [users, zones, areas]);
    
    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) { showToast("You must be logged in to place an order."); return; }
        if (cart.length === 0) { showToast("Your cart is empty."); return; }
        
        if (!city || !area || !streetAddress) {
            showToast("Please fill in all address fields.");
            return;
        }

        setIsPlacingOrder(true);

        const { distributorId, deliveryManId } = findAssignments(city, area);
        
        if (!distributorId) {
            showToast("Sorry, we could not find a distributor for your location.");
            setIsPlacingOrder(false);
            return;
        }
        
        const orderItems: OrderItem[] = cart.map(item => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.discountPrice || item.price
        }));

        const fullAddress = `${streetAddress}, ${area}, ${city}`;

        try {
            await addOrder({
                customerId: currentUser.id,
                items: orderItems,
                total: total,
                deliveryAddress: fullAddress,
                deliveryPhone: phone,
                distributorId: distributorId,
                deliveryManId: deliveryManId,
            });
            clearCart();
            showToast("Order placed successfully!");
            onOrderPlaced();
        } catch(error) {
            showToast("There was an error placing your order.");
            console.error(error);
        } finally {
            setIsPlacingOrder(false);
        }
    };

    return (
        <form onSubmit={handlePlaceOrder}>
            <h2 className="text-3xl font-bold mb-6">Checkout</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6 space-y-6">
                    <div>
                        <h3 className="text-xl font-bold mb-4">Shipping Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border rounded-lg" required />
                            <input type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-3 border rounded-lg" required />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <input type="text" placeholder="City / Zone" value={city} onChange={e => setCity(e.target.value)} className="w-full p-3 border rounded-lg" required />
                            <input type="text" placeholder="Area / Town" value={area} onChange={e => setArea(e.target.value)} className="w-full p-3 border rounded-lg" required />
                        </div>
                        <textarea
                            placeholder="Street Address, House No."
                            value={streetAddress}
                            onChange={(e) => setStreetAddress(e.target.value)}
                            className="w-full p-3 border rounded-lg mt-4 h-24"
                            required
                        />
                    </div>
                     <div>
                        <h3 className="text-xl font-bold mb-4">Shipping Method</h3>
                        <div className="space-y-3">
                            {shippingMethods.map(method => (
                                <label key={method.id} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedShipping?.id === method.id ? 'border-blue-500 ring-2 ring-blue-200' : ''}`}>
                                    <input type="radio" name="shipping" checked={selectedShipping?.id === method.id} onChange={() => setSelectedShipping(method)} className="h-4 w-4 text-blue-600" />
                                    <div className="ml-4 flex-1">
                                        <p className="font-semibold">{method.title}</p>
                                        <p className="text-sm text-gray-500">{method.duration}</p>
                                    </div>
                                    <p className="font-semibold">{formatCurrency(method.cost)}</p>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                        <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                        <div className="space-y-2 text-gray-600">
                           {cart.map(item => (
                               <div key={item.id} className="flex justify-between text-sm">
                                   <span>{item.name} x {item.quantity}</span>
                                   <span>{formatCurrency((item.discountPrice || item.price) * item.quantity)}</span>
                               </div>
                           ))}
                           <div className="flex justify-between pt-2 border-t"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                           <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(shippingCost)}</span></div>
                           <div className="flex justify-between border-t pt-2 mt-2 font-bold text-gray-800 text-lg"><span>Total</span><span>{formatCurrency(total)}</span></div>
                        </div>
                        <button 
                            type="submit"
                            disabled={isPlacingOrder}
                            className="w-full mt-6 bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors disabled:bg-green-400"
                        >
                           {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
                        </button>
                        <button type="button" onClick={onBackToCart} className="w-full mt-2 text-center text-blue-600 font-semibold text-sm hover:underline">
                            Back to Cart
                        </button>
                    </div>
                </div>
            </div>
        </form>
    )
};

const OrderHistoryView: React.FC = () => {
    const { orders, products, currentUser } = useAppContext();
    const myOrders = orders.filter(o => o.customerId === currentUser?.id)
        .sort((a,b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

    const getProduct = (id: string) => products.find(p => p.id === id);

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">My Orders</h2>
             {myOrders.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-md">
                    <p className="text-gray-500 text-lg">You haven't placed any orders yet.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {myOrders.map(order => (
                        <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                             <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">Order #{order.id}</p>
                                    <p className="text-sm text-gray-500">Placed on {new Date(order.orderDate).toLocaleDateString()}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>{order.status.replace(/_/g, ' ')}</span>
                            </div>
                            <div className="p-4">
                                {order.items.map(item => {
                                    const product = getProduct(item.productId);
                                    return (
                                        <div key={item.productId} className="flex items-center space-x-4 mb-3">
                                            <img loading="lazy" src={product?.imageUrl} alt={product?.name} className="w-16 h-16 object-cover rounded"/>
                                            <div className="flex-1">
                                                <p className="font-semibold">{product?.name}</p>
                                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                                        </div>
                                    )
                                })}
                            </div>
                            <div className="p-4 bg-gray-50 border-t flex justify-end items-center font-bold">
                                Total: <span className="ml-2 text-xl">{formatCurrency(order.total)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const AccountView: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
    const { currentUser, logout, orders, currentZone, setCurrentZone, zones } = useAppContext();
    const myOrdersCount = orders.filter(o => o.customerId === currentUser?.id).length;

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 text-center bg-gray-50 border-b">
                <img loading="lazy" src={currentUser?.avatar} alt="User" className="h-24 w-24 rounded-full mx-auto mb-4 ring-4 ring-white shadow-lg" />
                <h2 className="text-2xl font-bold text-gray-800">{currentUser?.name}</h2>
                <p className="text-gray-600">{currentUser?.email}</p>
            </div>
            <div className="divide-y">
                <ListItem icon={<HistoryIcon />} label="Order History" notification={myOrdersCount} onClick={() => onNavigate('history')} />
                
                {/* Zone Selection in Account View */}
                <div className="flex items-center justify-between w-full text-left py-3.5 px-4">
                    <div className="flex items-center">
                        <div className="text-gray-500 mr-4 w-6 h-6"><GlobeIcon /></div>
                        <span className="flex-1 text-gray-800 font-medium text-sm">Shopping Zone:</span>
                    </div>
                    <select
                        value={currentZone?.id || ''}
                        onChange={(e) => {
                            const newZone = zones.find(z => z.id === e.target.value);
                            if(newZone) setCurrentZone(newZone);
                        }}
                        className="border border-gray-300 rounded-md py-1 px-3 appearance-none bg-transparent text-sm font-medium hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        aria-label="Select shopping zone"
                    >
                        {zones.map(zone => (
                            <option key={zone.id} value={zone.id}>{zone.name}</option>
                        ))}
                    </select>
                </div>
                {/* End Zone Selection */}

                <ListItem icon={<MapPinIcon />} label="Shipping Addresses" onClick={() => {}} />
                <ListItem icon={<CogIcon />} label="Account Settings" onClick={() => {}} />
                <ListItem icon={<HeadsetIcon />} label="Help Center" onClick={() => {}} />
                <ListItem icon={<LogoutIcon />} label="Logout" onClick={logout} />
            </div>
        </div>
    );
};


const ProductDetailModal: React.FC<{ product: ProductType | null; onClose: () => void; onAddToCart: (product: ProductType, quantity: number) => void; }> = ({ product, onClose, onAddToCart }) => {
    if (!product) return null;
    const { getDistributorForZone, currentZone, categories } = useAppContext();
    const distributor = currentZone ? getDistributorForZone(currentZone.id) : null;
    const distributorName = distributor?.name || 'E-Mart';
    const brandName = product ? categories.find(c => c.id === product.categoryId)?.name : 'N/A';
    const [quantity, setQuantity] = useState(1);

    const handleAddToCartClick = () => {
        if (quantity > 0) {
            onAddToCart(product, quantity);
            onClose(); // Close modal after adding
        }
    };

    const incrementQuantity = () => setQuantity(q => q + 1);
    const decrementQuantity = () => setQuantity(q => (q > 1 ? q - 1 : 1));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl m-4" onClick={e => e.stopPropagation()}>
                <div className="p-4 flex justify-between items-center border-b">
                    <h2 className="text-xl font-bold text-gray-800">Product Details</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><CloseIcon className="h-6 w-6" /></button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <img loading="lazy" src={product.imageUrl} alt={product.name} className="w-full h-80 object-cover rounded-lg" />
                    <div>
                        <h3 className="text-2xl font-bold">{product.name}</h3>
                        <p className="text-gray-600 mt-2">{product.description}</p>
                        <div className="mt-4">
                            <span className={`text-3xl font-bold ${product.discountPrice ? 'text-red-600' : 'text-gray-800'}`}>{formatCurrency(product.discountPrice || product.price)}</span>
                            {product.discountPrice && <span className="text-lg text-gray-400 line-through ml-3">{formatCurrency(product.price)}</span>}
                        </div>
                        <div className="text-sm text-gray-500 mt-4 space-y-1">
                            <div><span className="font-semibold text-gray-700">Brand:</span> {brandName}</div>
                            <div><span className="font-semibold text-gray-700">Sold by:</span> {distributorName}</div>
                            <div><span className="font-semibold text-gray-700">Stock:</span> <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>{product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span></div>
                        </div>
                         <div className="flex items-center gap-4 mt-6">
                            <div className="flex items-center border rounded-lg">
                                <button onClick={decrementQuantity} className="p-3 border-r hover:bg-gray-50 rounded-l-lg" aria-label="Decrease quantity">
                                    <MinusIcon className="w-5 h-5 text-gray-600" />
                                </button>
                                <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                                <button onClick={incrementQuantity} className="p-3 border-l hover:bg-gray-50 rounded-r-lg" aria-label="Increase quantity">
                                    <PlusIcon className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <button onClick={handleAddToCartClick} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">Add to Cart</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PromotionalPopup: React.FC = () => {
    const { promotions } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);

    const promotion = promotions && promotions.length > 0 ? promotions[0] : null;

    useEffect(() => {
        if (promotion) {
            const hasSeenPopup = sessionStorage.getItem(`promo_${promotion.id}_seen`);
            if (!hasSeenPopup) {
                // Delay showing popup to make it less intrusive
                const timer = setTimeout(() => {
                    setIsOpen(true);
                }, 1500);
                return () => clearTimeout(timer);
            }
        }
    }, [promotion]);

    const handleClose = () => {
        setIsOpen(false);
        if (promotion) {
            sessionStorage.setItem(`promo_${promotion.id}_seen`, 'true');
        }
    };

    if (!isOpen || !promotion) {
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300 animate-fade-in">
            <div className="relative w-full max-w-md transform transition-all duration-300 animate-slide-up">
                <button onClick={handleClose} className="absolute -top-3 -right-3 md:top-2 md:right-2 bg-white/80 backdrop-blur-sm rounded-full p-1.5 shadow-lg text-gray-800 hover:text-black z-10">
                    <CloseIcon className="h-6 w-6" />
                </button>
                <img loading="lazy" src={promotion.imageUrl} alt="Special Offer" className="w-full h-auto object-contain rounded-lg shadow-xl" style={{ maxHeight: '80vh' }} />
            </div>
            <style>{`
                @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                @keyframes slide-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-slide-up { animation: slide-up 0.4s ease-out forwards; }
            `}</style>
        </div>
    );
};

const CustomerStorefront: React.FC = () => {
    const {
        currentUser, logout, cart, addToCart, removeFromCart, updateCartItemQuantity, clearCart,
        currentZone, setCurrentZone, showToast,
        zones,
    } = useAppContext();

    const [activeView, setActiveView] = useState('shop');
    const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);
    const [searchTerm, setSearchTerm] = useState(''); // New state for search term
    const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

    const handleAddToCart = (product: ProductType, quantity: number) => {
        addToCart(product, quantity);
        showToast(`${quantity} x ${product.name} added to cart!`);
    };

    const handleViewProduct = (product: ProductType) => setSelectedProduct(product);

    const renderView = () => {
        switch (activeView) {
            case 'shop': return <ShopView onViewProduct={handleViewProduct} searchTerm={searchTerm} />; // Pass search term
            case 'cart': return <CartView onContinueShopping={() => setActiveView('shop')} onCheckout={() => setActiveView('checkout')} />;
            case 'checkout': return <CheckoutView onBackToCart={() => setActiveView('cart')} onOrderPlaced={() => setActiveView('history')} />
            case 'history': return <OrderHistoryView />;
            case 'account': return <AccountView onNavigate={setActiveView} />;
            default: return <ShopView onViewProduct={handleViewProduct} searchTerm={searchTerm} />;
        }
    };
    
    if (!currentZone) return null;

    return (
        <div className="bg-gray-50 min-h-screen pb-20 md:pb-0">
            <PromotionalPopup />
            <header className="bg-white shadow-md sticky top-0 z-40">
                <div className="container mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-2">
                    <button
                        onClick={() => { setActiveView('shop'); setSearchTerm(''); }}
                        className="focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-md mr-4 flex items-center justify-center"
                        aria-label="Go to homepage"
                        style={{ minHeight: '40px' }}
                    >
                        {/* FIX: Removed usage of 'settings' which is not available in the context. */}
                        <span className="text-3xl font-bold text-blue-600 tracking-wider">EBM</span>
                    </button>
                    
                    {/* Search Bar */}
                    <div className="flex-1 max-w-xl relative">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search for products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Search products"
                        />
                    </div>
                    {/* End Search Bar */}

                    <div className="hidden md:flex items-center space-x-4 ml-auto"> {/* Aligns cart/user to right, hidden on small screens */}
                         <button onClick={() => setActiveView('cart')} className="relative p-2 rounded-full hover:bg-gray-100" aria-label="View shopping cart">
                             <ShoppingCartIcon className="h-6 w-6 text-gray-600"/>
                             {cartItemCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{cartItemCount}</span>}
                         </button>
                         <button onClick={() => setActiveView('account')} className="p-2 rounded-full hover:bg-gray-100" aria-label="View account settings">
                             <UserIcon className="h-6 w-6 text-gray-600"/>
                         </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-4 md:p-6">
                {renderView()}
            </main>
            
            {/* Footer */}
            <footer className="bg-white shadow-md py-8 mt-12 hidden md:block"> {/* Hide on mobile when bottom nav is present */}
                <div className="container mx-auto px-4 text-center text-gray-600">
                    <div className="mb-4">
                        <h3 className="text-xl font-bold text-blue-600 mb-2">E-Commerce Mart</h3>
                        <p className="text-sm">Your one-stop shop for everything you need.</p>
                    </div>
                    <div className="flex flex-wrap justify-center space-x-6 mb-4">
                        <a href="#" className="text-gray-500 hover:text-blue-600 transition-colors">About Us</a>
                        <a href="#" className="text-gray-500 hover:text-blue-600 transition-colors">Contact</a>
                        <a href="#" className="text-gray-500 hover:text-blue-600 transition-colors">Privacy Policy</a>
                        <a href="#" className="text-gray-500 hover:text-blue-600 transition-colors">Terms of Service</a>
                    </div>
                    <div className="flex flex-col md:flex-row justify-center items-center space-y-2 md:space-y-0 md:space-x-8 mb-4">
                        <div className="flex items-center space-x-2">
                            <MapPinIcon className="w-5 h-5 text-gray-500" />
                            <span className="text-sm">123 E-Mart Lane, Suite 45, Karachi, Pakistan</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <PhoneIcon className="w-5 h-5 text-gray-500" />
                            <span className="text-sm">+92 300 1234567</span>
                        </div>
                    </div>
                    <div className="flex justify-center space-x-4 mb-4">
                        {/* Example Social Icons (replace with actual links) */}
                        <a href="#" aria-label="Facebook" className="text-gray-500 hover:text-blue-600 transition-colors">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.406 2.862 8.135 6.839 9.488.5.087.687-.21.687-.468 0-.232-.008-.847-.013-1.673-2.782.602-3.371-1.34-3.371-1.34-.454-1.157-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.004.07 1.533 1.034 1.533 1.034.892 1.529 2.341 1.087 2.91.832.091-.645.35-1.087.637-1.334-2.22-.251-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.03-2.684-.104-.251-.448-1.27.097-2.659 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.006 1.7.112 2.493.305 1.909-1.296 2.747-1.026 2.747-1.026.546 1.39.202 2.408.097 2.659.64.7 1.029 1.593 1.029 2.684 0 3.841-2.339 4.686-4.567 4.935.358.309.674.919.674 1.85 0 1.336-.012 2.417-.012 2.747 0 .259.18.559.692.467C21.144 20.155 24 16.426 24 12.017 24 6.484 19.523 2 12 2Z" /></svg>
                        </a>
                        <a href="#" aria-label="Twitter" className="text-gray-500 hover:text-blue-600 transition-colors">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.36-.83.5-1.75.85-2.73 1.04C17.75 4.71 16.5 4 15.14 4c-2.3 0-4.17 1.87-4.17 4.17 0 .33.04.65.11.95-3.47-.17-6.53-1.84-8.59-4.36-.36.62-.56 1.34-.56 2.13 0 1.45.74 2.73 1.87 3.48-.68-.02-1.32-.2-1.88-.52v.05c0 2.03 1.44 3.72 3.35 4.1-.35.09-.72.13-1.1.13-.27 0-.53-.03-.79-.08.53 1.66 2.08 2.87 3.92 2.91-1.43 1.12-3.23 1.79-5.18 1.79-.34 0-.68-.02-1.01-.06C3.96 20.3 6.31 21 8.94 21c6.54 0 10.1-5.41 10.1-10.1 0-.15 0-.3-.01-.45.7-.51 1.31-1.15 1.79-1.87z" /></svg>
                        </a>
                        <a href="#" aria-label="Instagram" className="text-gray-500 hover:text-blue-600 transition-colors">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M7.5 2C4.467 2 2 4.467 2 7.5v9C2 19.533 4.467 22 7.5 22h9c3.033 0 5.5-2.467 5.5-5.5v-9c0-3.033-2.467-5.5-5.5-5.5h-9zm0 2h9c2.071 0 3.5 1.429 3.5 3.5v9c0 2.071-1.429 3.5-3.5 3.5h-9c-2.071 0-3.5-1.429-3.5-3.5v-9c0-2.071 1.429 3.5 3.5-3.5zm7 1.5a1 1 0 100 2 1 1 0 000-2zm-3 2.5a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4z" /></svg>
                        </a>
                    </div>
                    <p className="text-xs mt-4">&copy; {new Date().getFullYear()} E-Commerce Mart. All rights reserved.</p>
                </div>
            </footer>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white shadow-t-md border-t flex justify-around p-2 md:hidden z-[45]">
                <button onClick={() => setActiveView('shop')} className={`flex flex-col items-center justify-center w-full transition-colors ${activeView === 'shop' ? 'text-blue-600' : 'text-gray-500'}`}>
                    <HomeIcon className="h-6 w-6" />
                    <span className="text-xs mt-1">Home</span>
                </button>
                <button onClick={() => setActiveView('cart')} className={`flex flex-col items-center justify-center w-full transition-colors ${activeView === 'cart' ? 'text-blue-600' : 'text-gray-500'}`}>
                    <div className="relative">
                        <ShoppingCartIcon className="h-6 w-6" />
                        {cartItemCount > 0 && (
                            <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                {cartItemCount}
                            </span>
                        )}
                    </div>
                    <span className="text-xs mt-1">Cart</span>
                </button>
                <button onClick={() => setActiveView('account')} className={`flex flex-col items-center justify-center w-full transition-colors ${activeView === 'account' ? 'text-blue-600' : 'text-gray-500'}`}>
                    <UserIcon className="h-6 w-6" />
                    <span className="text-xs mt-1">Account</span>
                </button>
            </nav>

            <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onAddToCart={handleAddToCart} />
            <style>{`
                @keyframes fadeInSlow { 0% { opacity: 0; } 100% { opacity: 1; } }
                .animate-fade-in-slow { animation: fadeInSlow 0.8s ease-in-out forwards; }
                @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
                .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
                @keyframes slide-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
                .animate-slide-up { animation: slide-up 0.4s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default CustomerStorefront;