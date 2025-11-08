import React, { useState, useMemo } from 'react';
import { useAppContext } from '../App';
import { 
    DashboardIcon, UsersIcon, BriefcaseIcon, OrdersIcon, GlobeIcon, 
    CogIcon, ChatBubbleIcon, DollarIcon, ShoppingCartIcon, SendIcon,
    PencilIcon, TrashIcon, PlusIcon, CashRegisterIcon, ImageIcon, MapPinIcon, HistoryIcon, TruckIcon, PhoneIcon
} from './common/Icons';
import { User, Order, OrderStatus, UserRole, Product, Zone, Banner, ShippingMethod, Category } from '../types';
import DashboardLayout from './common/DashboardLayout';
import StatCard from './common/StatCard';
import Modal from './common/Modal';

const formatCurrency = (amount: number) => `PKR ${amount.toLocaleString()}`;

const getStatusColor = (status: OrderStatus) => ({
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [OrderStatus.PROCESSING]: 'bg-blue-100 text-blue-800',
    [OrderStatus.SHIPPED]: 'bg-indigo-100 text-indigo-800',
    [OrderStatus.OUT_FOR_DELIVERY]: 'bg-purple-100 text-purple-800',
    [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
    [OrderStatus.RETURNED]: 'bg-orange-100 text-orange-800',
}[status] || 'bg-gray-100 text-gray-800');

// --- Helper for file to base64 conversion ---
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

// --- SUB-COMPONENTS & VIEWS --- //

const AdminDashboard: React.FC = () => {
    const { users, orders, products } = useAppContext();
    const totalRevenue = orders.filter(o => o.status === OrderStatus.DELIVERED).reduce((acc, order) => acc + order.total, 0);
    const totalOrders = orders.length;
    const totalCustomers = users.filter(u => u.role === UserRole.CUSTOMER).length;
    const totalProducts = products.length;

    const getCustomerName = (id: string) => users.find(u => u.id === id)?.name || 'N/A';

    return (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<DollarIcon className="h-6 w-6"/>} color="#10B981" />
                <StatCard title="Total Orders" value={totalOrders} icon={<OrdersIcon className="h-6 w-6"/>} color="#3B82F6" />
                <StatCard title="Total Customers" value={totalCustomers} icon={<UsersIcon className="h-6 w-6"/>} color="#F59E0B" />
                <StatCard title="Total Products" value={totalProducts} icon={<ShoppingCartIcon className="h-6 w-6"/>} color="#EF4444" />
            </div>
            <div className="mt-8 bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
                            <tr><th className="p-3">Order ID</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Status</th></tr>
                        </thead>
                        <tbody>
                            {orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()).slice(0, 5).map(order => (
                                <tr key={order.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-mono text-sm">{order.id}</td>
                                    <td className="p-3">{getCustomerName(order.customerId)}</td>
                                    <td className="p-3">{formatCurrency(order.total)}</td>
                                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const ManageUsers: React.FC = () => {
    const { users, zones, addUser, updateUser, deleteUser, showToast } = useAppContext();
    const [activeTab, setActiveTab] = useState<UserRole>(UserRole.ADMIN);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const initialUserState = { name: '', email: '', phone: '', password: '', role: activeTab, zoneId: zones[0]?.id || '', avatar: '', idCardImageUrl: '', licenseImageUrl: '' };
    const [formData, setFormData] = useState<any>(initialUserState);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        if (e.target.files && e.target.files[0]) {
            const base64 = await toBase64(e.target.files[0]);
            setFormData({...formData, [field]: base64});
        }
    };

    const openAddModal = () => {
        setEditingUser(null);
        setFormData({ ...initialUserState, role: activeTab, zoneId: zones[0]?.id || '' });
        setIsModalOpen(true);
    };

    const openEditModal = (user: User) => {
        setEditingUser(user);
        setFormData(user);
        setIsModalOpen(true);
    };

    const handleDelete = async (user: User) => {
        if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
            try {
                await deleteUser(user.id);
                showToast(`${user.name} has been deleted.`);
            } catch (error) {
                showToast(`Error deleting ${user.name}.`);
            }
        }
    }

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (editingUser) {
                await updateUser(formData as User);
                showToast(`${formData.name} updated.`);
            } else {
                await addUser(formData as Omit<User, 'id' | 'avatar'>);
                showToast(`${formData.name} created.`);
            }
            setIsModalOpen(false);
        } catch (error) {
            showToast('An error occurred while saving.');
        } finally {
            setIsSaving(false);
        }
    };

    const usersByRole = users.filter(u => u.role === activeTab);

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Manage Users</h2>
                <button onClick={openAddModal} className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600"><PlusIcon className="h-5 w-5"/> Add {activeTab === UserRole.DISTRIBUTOR ? 'Distributor' : activeTab}</button>
            </div>
            <div className="border-b mb-4">
                <nav className="-mb-px flex space-x-6">
                    {[UserRole.ADMIN, UserRole.CUSTOMER, UserRole.DISTRIBUTOR, UserRole.DELIVERY].map(role => (
                        <button key={role} onClick={() => setActiveTab(role)} className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === role ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>{role === UserRole.DISTRIBUTOR ? 'DISTRIBUTORS' : `${role}S`}</button>
                    ))}
                </nav>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider"><tr><th className="p-3">Name</th><th className="p-3">Contact</th><th className="p-3">Zone</th><th className="p-3 text-right">Actions</th></tr></thead>
                    <tbody>
                        {usersByRole.map(user => (
                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 flex items-center"><img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full mr-3 object-cover"/>{user.name}</td>
                                <td className="p-3"><div>{user.email}</div><div className="text-xs text-gray-500">{user.phone}</div></td>
                                <td className="p-3">{zones.find(z => z.id === user.zoneId)?.name}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => openEditModal(user)} className="p-2 rounded-full text-blue-500 hover:bg-blue-100"><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => handleDelete(user)} className="p-2 rounded-full text-red-500 hover:bg-red-100"><TrashIcon className="h-5 w-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? `Edit ${editingUser.name}` : `Add New ${activeTab === UserRole.DISTRIBUTOR ? 'Distributor' : activeTab}`}>
                <div className="space-y-4">
                    <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded"/>
                    <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded"/>
                    <input type="tel" placeholder="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2 border rounded"/>
                    <input type="password" placeholder="Password (leave blank to keep unchanged)" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full p-2 border rounded" />
                    {(formData.role === UserRole.DISTRIBUTOR || formData.role === UserRole.DELIVERY) && (
                        <select value={formData.zoneId} onChange={e => setFormData({...formData, zoneId: e.target.value})} className="w-full p-2 border rounded bg-white"><option>Select Zone</option>{zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}</select>
                    )}
                    <div>
                        <label className="text-sm font-medium text-gray-700">Profile Image</label>
                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'avatar')} className="w-full p-2 border rounded text-sm"/>
                        {formData.avatar && <img src={formData.avatar} alt="preview" className="mt-2 h-20 w-20 object-cover rounded-full" />}
                    </div>
                    {formData.role === UserRole.DELIVERY && (
                        <>
                             <div>
                                <label className="text-sm font-medium text-gray-700">ID Card Image</label>
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'idCardImageUrl')} className="w-full p-2 border rounded text-sm"/>
                                {formData.idCardImageUrl && <img src={formData.idCardImageUrl} alt="id preview" className="mt-2 h-24 w-full object-contain rounded-md border p-1" />}
                            </div>
                             <div>
                                <label className="text-sm font-medium text-gray-700">License Image</label>
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'licenseImageUrl')} className="w-full p-2 border rounded text-sm"/>
                                {formData.licenseImageUrl && <img src={formData.licenseImageUrl} alt="license preview" className="mt-2 h-24 w-full object-contain rounded-md border p-1" />}
                            </div>
                        </>
                    )}
                    <button onClick={handleSave} disabled={isSaving} className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-blue-400">
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </Modal>
        </div>
    );
};

// FIX: This entire component has been updated to align with the current data model.
// The previous implementation used an outdated 'distributorId' on products.
// It now correctly uses 'zoneIds', includes fields for MSKU and Category,
// and features a multi-select for assigning zones to a product, resolving multiple silent and reported errors.
const ManageProducts: React.FC = () => {
    const { products, zones, categories, addProduct, updateProduct, deleteProduct, showToast } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const initialProductState = { name: '', price: 0, stock: 0, imageUrl: '', description: '', zoneIds: [], categoryId: categories[0]?.id || '', discountPrice: undefined, msku: '' };
    const [formData, setFormData] = useState<any>(initialProductState);

    const getCategoryName = (id: string) => categories.find(c => c.id === id)?.name || 'N/A';
    const getZoneNames = (zoneIds: string[] = []) => (zoneIds || []).map(id => zones.find(z => z.id === id)?.name || 'N/A').join(', ');

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const base64 = await toBase64(e.target.files[0]);
            setFormData({...formData, imageUrl: base64});
        }
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setFormData(initialProductState);
        setIsModalOpen(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setFormData(product);
        setIsModalOpen(true);
    };

    const handleDelete = async (product: Product) => {
        if (window.confirm(`Are you sure you want to delete ${product.name}?`)) {
            try {
                await deleteProduct(product.id);
                showToast(`${product.name} deleted.`);
            } catch (error) {
                showToast(`Error deleting ${product.name}.`);
            }
        }
    }

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (editingProduct) {
                await updateProduct(formData as Product);
                 showToast(`${formData.name} updated.`);
            } else {
                await addProduct(formData);
                showToast(`${formData.name} added.`);
            }
            setIsModalOpen(false);
        } catch (error) {
            showToast('An error occurred while saving.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-semibold">Manage Products</h2>
                 <button onClick={openAddModal} className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600"><PlusIcon className="h-5 w-5"/> Add Product</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider"><tr><th className="p-3">Product</th><th className="p-3">MSKU</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Zones</th><th className="p-3 text-right">Actions</th></tr></thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 flex items-center"><img src={product.imageUrl} alt={product.name} className="w-10 h-10 object-cover rounded mr-3"/>{product.name}</td>
                                <td className="p-3 text-sm">{product.msku || 'N/A'}</td>
                                <td className="p-3 text-sm">{getCategoryName(product.categoryId)}</td>
                                <td className="p-3">
                                    {product.discountPrice ? (
                                        <div>
                                            <span className="text-red-600 font-bold">{formatCurrency(product.discountPrice)}</span>
                                            <span className="line-through text-gray-500 text-xs ml-2">{formatCurrency(product.price)}</span>
                                        </div>
                                    ) : (
                                        formatCurrency(product.price)
                                    )}
                                </td>
                                <td className="p-3">{product.stock}</td>
                                <td className="p-3 text-sm">{getZoneNames(product.zoneIds)}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => openEditModal(product)} className="p-2 rounded-full text-blue-500 hover:bg-blue-100"><PencilIcon className="h-5 w-5"/></button>
                                    <button onClick={() => handleDelete(product)} className="p-2 rounded-full text-red-500 hover:bg-red-100"><TrashIcon className="h-5 w-5"/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add Product'}>
                <div className="space-y-3">
                    <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded"/>
                    <input type="text" placeholder="MSKU Code" value={formData.msku || ''} onChange={e => setFormData({...formData, msku: e.target.value})} className="w-full p-2 border rounded" required/>
                    <input type="number" placeholder="Price (PKR)" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full p-2 border rounded"/>
                    <input type="number" placeholder="Discount Price (Optional)" value={formData.discountPrice || ''} onChange={e => setFormData({...formData, discountPrice: e.target.value ? Number(e.target.value) : undefined})} className="w-full p-2 border rounded"/>
                    <input type="number" placeholder="Stock" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="w-full p-2 border rounded"/>
                    <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded h-24"/>
                    <div>
                        <label className="text-sm font-medium text-gray-700">Zones</label>
                        {/* FIX: Add explicit type to 'option' to resolve 'unknown' type error. */}
                        <select multiple value={formData.zoneIds || []} onChange={e => setFormData({...formData, zoneIds: Array.from(e.target.selectedOptions, (option: HTMLOptionElement) => option.value)})} className="w-full p-2 border rounded bg-white h-24">
                            {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Hold Ctrl (or Cmd on Mac) to select multiple zones.</p>
                    </div>
                    <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full p-2 border rounded bg-white">
                        <option value="">Select Category (Optional)</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <div>
                        <label className="text-sm font-medium text-gray-700">Product Image</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="w-full p-2 border rounded text-sm"/>
                        {formData.imageUrl && <img src={formData.imageUrl} alt="preview" className="mt-2 h-24 w-24 object-cover rounded-md" />}
                    </div>
                    <button onClick={handleSave} disabled={isSaving} className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-blue-400">
                        {isSaving ? 'Saving...' : 'Save Product'}
                    </button>
                </div>
            </Modal>
        </div>
    );
};


const ManageOrders: React.FC = () => {
    const { orders, users, updateOrderStatus, showToast } = useAppContext();
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    const getCustomer = (id: string) => users.find(u => u.id === id);
    const getDeliveryManName = (id: string) => users.find(u => u.id === id)?.name || 'N/A';
    
    const setDateRange = (period: 'today' | 'week' | 'month') => {
        const now = new Date();
        let start = new Date(now);
        start.setHours(0, 0, 0, 0);
        let end = new Date(now);
        end.setHours(23, 59, 59, 999);

        if (period === 'week') {
            start.setDate(now.getDate() - now.getDay());
        } else if (period === 'month') {
            start.setDate(1);
        }
        
        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    };
    
    const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
        try {
            await updateOrderStatus(orderId, status);
            showToast(`Order #${orderId} status updated.`);
        } catch (error) {
            showToast('Failed to update order status.');
        }
    };

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const orderDate = new Date(order.orderDate);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            if (start) start.setHours(0, 0, 0, 0);
            if (end) end.setHours(23, 59, 59, 999);

            if (start && orderDate < start) return false;
            if (end && orderDate > end) return false;
            return true;
        }).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    }, [orders, startDate, endDate]);

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Manage Orders</h2>
            
            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                    <button onClick={() => setDateRange('today')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">Today</button>
                    <button onClick={() => setDateRange('week')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">This Week</button>
                    <button onClick={() => setDateRange('month')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">This Month</button>
                </div>
                 <div className="flex items-center gap-2 flex-grow">
                    <span className="font-medium text-sm">Custom Range:</span>
                    <input type="date" value={startDate || ''} onChange={e => setStartDate(e.target.value)} className="p-1 border rounded text-sm"/>
                    <span className="text-sm">to</span>
                    <input type="date" value={endDate || ''} onChange={e => setEndDate(e.target.value)} className="p-1 border rounded text-sm"/>
                    <button onClick={() => { setStartDate(null); setEndDate(null); }} className="px-3 py-1 text-sm text-gray-600 hover:text-black">Clear</button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider"><tr><th className="p-3">ID</th><th className="p-3">Customer & Address</th><th className="p-3">Delivery Man</th><th className="p-3">Total</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead>
                    <tbody>
                        {filteredOrders.length > 0 ? filteredOrders.map(order => {
                            const customer = getCustomer(order.customerId);
                            return (
                                <tr key={order.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-mono text-sm">{order.id}</td>
                                    <td className="p-3">
                                        <div>{customer?.name || 'N/A'}</div>
                                        <div className="text-xs text-gray-500 flex items-center mt-1">
                                            <span className="truncate max-w-xs">{order.deliveryAddress}</span>
                                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.deliveryAddress)}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-500 hover:text-blue-700 flex-shrink-0">
                                                <MapPinIcon className="h-4 w-4" />
                                            </a>
                                        </div>
                                         {(order.deliveryPhone || customer?.phone) && (
                                            <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                                <PhoneIcon className="w-3 h-3"/>
                                                {order.deliveryPhone || customer?.phone}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-3 text-sm">{order.deliveryManId ? getDeliveryManName(order.deliveryManId) : 'N/A'}</td>
                                    <td className="p-3">{formatCurrency(order.total)}</td>
                                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span></td>
                                    <td className="p-3">
                                        <select value={order.status} onChange={(e) => handleStatusUpdate(order.id, e.target.value as OrderStatus)} className="p-1 border rounded bg-white text-sm">
                                            {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr><td colSpan={6} className="text-center p-8 text-gray-500">No orders found for the selected period.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Generic Management Component
const ManageSimpleType: React.FC<{
    title: string;
    items: any[];
    onSave: (item: any) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    form: React.FC<{item: any | null, onSave: (item: any) => Promise<void>, onClose: () => void}>
}> = ({ title, items, onSave, onDelete, form: FormComponent }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<any | null>(null);

    const openAddModal = () => { setEditingItem(null); setIsModalOpen(true); };
    const openEditModal = (item: any) => { setEditingItem(item); setIsModalOpen(true); };
    const handleDelete = async (item: any) => {
        if (window.confirm(`Are you sure you want to delete ${item.name || item.title}?`)) {
            await onDelete(item.id);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">{title}</h2>
                <button onClick={openAddModal} className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600">
                    <PlusIcon className="h-5 w-5" /> Add New
                </button>
            </div>
            <div className="space-y-2">
                {items.map(item => (
                    <div key={item.id} className="border-b p-2 flex justify-between items-center hover:bg-gray-50">
                        <div className="flex-1">
                            <div className="flex items-center gap-3">
                                {item.imageUrl && <img src={item.imageUrl} alt={item.name || item.title} className="w-10 h-10 rounded object-cover" />}
                                <span className="font-medium">{item.name || item.title}</span>
                                {item.isDefault && <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full ml-2">Default</span>}
                            </div>
                            {(item.duration || typeof item.cost !== 'undefined') && (
                                <div className="text-sm text-gray-500 mt-1 ml-1">
                                    {item.duration && <span>Duration: {item.duration}</span>}
                                    {item.duration && typeof item.cost !== 'undefined' && <span className="mx-2">|</span>}
                                    {typeof item.cost !== 'undefined' && <span>Cost: {formatCurrency(item.cost)}</span>}
                                </div>
                            )}
                        </div>
                        <div>
                            <button onClick={() => openEditModal(item)} className="p-2 rounded-full text-blue-500 hover:bg-blue-100"><PencilIcon className="h-5 w-5"/></button>
                            <button onClick={() => handleDelete(item)} className="p-2 rounded-full text-red-500 hover:bg-red-100"><TrashIcon className="h-5 w-5"/></button>
                        </div>
                    </div>
                ))}
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingItem ? `Edit` : `Add New`}>
                <FormComponent item={editingItem} onSave={onSave} onClose={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
}

// Forms for Simple Types
const ZoneForm: React.FC<{item: Zone | null, onSave: (i: any) => Promise<void>, onClose: () => void}> = ({item, onSave, onClose}) => {
    const [name, setName] = useState(item?.name || '');
    const [isSaving, setIsSaving] = useState(false);
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave({ ...item, name });
            onClose();
        } finally {
            setIsSaving(false);
        }
    };
    return <form onSubmit={handleSubmit} className="space-y-4">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Zone Name" className="w-full p-2 border rounded" required />
        <button type="submit" disabled={isSaving} className="w-full bg-blue-500 text-white py-2 rounded disabled:bg-blue-400">{isSaving ? 'Saving...' : 'Save'}</button>
    </form>;
};

const BannerForm: React.FC<{
    item: Banner | null,
    onSave: (item: any) => Promise<void>,
    onClose: () => void
}> = ({ item, onSave, onClose }) => {
    const { zones, products } = useAppContext();
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: item?.title || '',
        text: item?.text || '',
        zoneId: item?.zoneId || zones[0]?.id,
        imageUrl: item?.imageUrl || '',
        productId: item?.productId || undefined
    });

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const base64 = await toBase64(e.target.files[0]);
            setFormData(f => ({ ...f, imageUrl: base64 }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave({ ...item, ...formData });
            onClose();
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input value={formData.title} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="Title" className="w-full p-2 border rounded" required />
            <input value={formData.text} onChange={e => setFormData(f => ({ ...f, text: e.target.value }))} placeholder="Text" className="w-full p-2 border rounded" required />
            <select value={formData.zoneId} onChange={e => setFormData(f => ({ ...f, zoneId: e.target.value }))} className="w-full p-2 border rounded bg-white">
                {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
            </select>
            <select value={formData.productId || ''} onChange={e => setFormData(f => ({ ...f, productId: e.target.value || undefined }))} className="w-full p-2 border rounded bg-white">
                <option value="">Link to Product (Optional)</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <div>
                <label className="text-sm font-medium text-gray-700">Banner Image</label>
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full p-2 border rounded text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                {formData.imageUrl && <img src={formData.imageUrl} alt="preview" className="mt-2 h-32 w-full object-cover rounded-md" />}
            </div>
            <div className="flex justify-end pt-4 border-t">
                 <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md mr-2 hover:bg-gray-300">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-blue-400">
                    {isSaving ? 'Saving...' : 'Save Banner'}
                </button>
            </div>
        </form>
    );
};

const ManageBanners: React.FC = () => {
    const { banners, products, addBanner, updateBanner, deleteBanner, showToast } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

    const openAddModal = () => { setEditingBanner(null); setIsModalOpen(true); };
    const openEditModal = (banner: Banner) => { setEditingBanner(banner); setIsModalOpen(true); };

    const handleDelete = async (banner: Banner) => {
        if (window.confirm(`Are you sure you want to delete the banner "${banner.title}"?`)) {
            try {
                await deleteBanner(banner.id);
                showToast('Banner deleted.');
            } catch (error) {
                showToast('Error deleting banner.');
            }
        }
    };
    
    const handleSave = async (bannerData: Omit<Banner, 'id'> | Banner) => {
        if ('id' in bannerData) {
            await updateBanner(bannerData);
            showToast('Banner updated.');
        } else {
            await addBanner(bannerData);
            showToast('Banner created.');
        }
        setIsModalOpen(false);
    };

    const getProductName = (productId?: string) => {
        if (!productId) return null;
        return products.find(p => p.id === productId)?.name || 'Linked product not found';
    }

    return (
         <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Manage Banners</h2>
                <button onClick={openAddModal} className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600">
                    <PlusIcon className="h-5 w-5"/> Add Banner
                </button>
            </div>
            <div className="space-y-4">
                {banners.map(banner => (
                    <div key={banner.id} className="border rounded-lg p-3 flex items-center gap-4 hover:bg-gray-50">
                        <img src={banner.imageUrl} alt={banner.title} className="w-48 h-20 object-cover rounded-md shadow-sm" />
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-800">{banner.title}</h3>
                            <p className="text-sm text-gray-600">{banner.text}</p>
                            {banner.productId && (
                                <p className="text-xs text-blue-600 mt-1 font-semibold bg-blue-100 px-2 py-0.5 rounded-full inline-block">
                                    → Links to: {getProductName(banner.productId)}
                                </p>
                            )}
                        </div>
                         <div className="flex items-center gap-1">
                            <button onClick={() => openEditModal(banner)} className="p-2 rounded-full text-blue-500 hover:bg-blue-100"><PencilIcon className="h-5 w-5"/></button>
                            <button onClick={() => handleDelete(banner)} className="p-2 rounded-full text-red-500 hover:bg-red-100"><TrashIcon className="h-5 w-5"/></button>
                        </div>
                    </div>
                ))}
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingBanner ? 'Edit Banner' : 'Add New Banner'}>
                <BannerForm item={editingBanner} onSave={handleSave} onClose={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};


const ShippingMethodForm: React.FC<{item: ShippingMethod | null, onSave: (i: any) => Promise<void>, onClose: () => void}> = ({item, onSave, onClose}) => {
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({ 
        title: item?.title || '', 
        duration: item?.duration || '',
        cost: item?.cost || 0,
        isDefault: item?.isDefault || false
    });
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave({ ...item, ...formData });
            onClose();
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input 
                value={formData.title} 
                onChange={e => setFormData(f => ({...f, title: e.target.value}))} 
                placeholder="Method Title" 
                className="w-full p-2 border rounded" 
                required 
            />
            <input 
                value={formData.duration} 
                onChange={e => setFormData(f => ({...f, duration: e.target.value}))} 
                placeholder="Duration (e.g. 3-5 days)" 
                className="w-full p-2 border rounded" 
                required 
            />
            <input 
                type="number"
                value={formData.cost} 
                onChange={e => setFormData(f => ({...f, cost: Number(e.target.value)}))} 
                placeholder="Cost (PKR)" 
                className="w-full p-2 border rounded" 
                required 
            />
            <label className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50 cursor-pointer">
                <input 
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={e => setFormData(f => ({...f, isDefault: e.target.checked}))}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span>Set as default shipping method</span>
            </label>
            <div className="flex justify-end pt-4 border-t">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md mr-2 hover:bg-gray-300">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-blue-400">
                    {isSaving ? 'Saving...' : 'Save'}
                </button>
            </div>
        </form>
    );
};

const OrderHistory: React.FC = () => {
    const { orders, users } = useAppContext();
    const [startDate, setStartDate] = useState<string | null>(null);
    const [endDate, setEndDate] = useState<string | null>(null);

    const getCustomerName = (id: string) => users.find(u => u.id === id)?.name || 'N/A';
    const getDeliveryManName = (id?: string) => id ? (users.find(u => u.id === id)?.name || 'N/A') : 'N/A';

    const setDateRange = (period: 'today' | 'week' | 'month') => {
        const now = new Date();
        let start = new Date(now);
        start.setHours(0, 0, 0, 0);
        let end = new Date(now);
        end.setHours(23, 59, 59, 999);

        if (period === 'week') {
            start.setDate(now.getDate() - now.getDay());
        } else if (period === 'month') {
            start.setDate(1);
        }
        
        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    };

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const orderDate = new Date(order.orderDate);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            if (start) start.setHours(0, 0, 0, 0);
            if (end) end.setHours(23, 59, 59, 999);

            if (start && orderDate < start) return false;
            if (end && orderDate > end) return false;
            return true;
        }).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    }, [orders, startDate, endDate]);

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Order History</h2>
            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                    <button onClick={() => setDateRange('today')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">Today</button>
                    <button onClick={() => setDateRange('week')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">This Week</button>
                    <button onClick={() => setDateRange('month')} className="px-3 py-1 text-sm bg-gray-200 rounded-full hover:bg-gray-300">This Month</button>
                </div>
                 <div className="flex items-center gap-2 flex-grow">
                    <span className="font-medium text-sm">Custom Range:</span>
                    <input type="date" value={startDate || ''} onChange={e => setStartDate(e.target.value)} className="p-1 border rounded text-sm"/>
                    <span className="text-sm">to</span>
                    <input type="date" value={endDate || ''} onChange={e => setEndDate(e.target.value)} className="p-1 border rounded text-sm"/>
                    <button onClick={() => { setStartDate(null); setEndDate(null); }} className="px-3 py-1 text-sm text-gray-600 hover:text-black">Clear</button>
                </div>
            </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-3">Order ID</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Date</th>
                            <th className="p-3">Total</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Delivery Man</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.length > 0 ? filteredOrders.map(order => (
                            <tr key={order.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 font-mono text-sm">{order.id}</td>
                                <td className="p-3">{getCustomerName(order.customerId)}</td>
                                <td className="p-3">{new Date(order.orderDate).toLocaleDateString()}</td>
                                <td className="p-3">{formatCurrency(order.total)}</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span></td>
                                <td className="p-3">{getDeliveryManName(order.deliveryManId)}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan={6} className="text-center p-8 text-gray-500">No orders found for the selected period.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const AdminPanel: React.FC = () => {
    const [activeView, setActiveView] = useState('dashboard');

    const { 
        zones, addZone, updateZone, deleteZone, 
        shippingMethods, addShippingMethod, updateShippingMethod, deleteShippingMethod, 
        showToast 
    } = useAppContext();
    
    const sidebarLinks = [
        { label: 'Dashboard', icon: <DashboardIcon className="h-5 w-5"/>, view: 'dashboard' },
        { label: 'Manage Users', icon: <UsersIcon className="h-5 w-5"/>, view: 'users' },
        { label: 'Manage Products', icon: <BriefcaseIcon className="h-5 w-5"/>, view: 'products' },
        { label: 'Manage Orders', icon: <OrdersIcon className="h-5 w-5"/>, view: 'orders' },
        { label: 'Manage Banners', icon: <ImageIcon className="h-5 w-5"/>, view: 'banners' },
        { label: 'Manage Zones', icon: <GlobeIcon className="h-5 w-5"/>, view: 'zones' },
        { label: 'Manage Shipping', icon: <TruckIcon className="h-5 w-5"/>, view: 'shipping' },
        { label: 'Order History', icon: <HistoryIcon className="h-5 w-5"/>, view: 'history' },
    ];

    const handleSave = async (type: string, item: any) => {
        const isNew = !item.id;
        if (type === 'zone') isNew ? await addZone(item.name) : await updateZone(item);
        if (type === 'shipping') isNew ? await addShippingMethod(item) : await updateShippingMethod(item);
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} ${isNew ? 'added' : 'updated'}.`);
    }
    
    const handleDelete = async (type: string, id: string) => {
        if (type === 'zone') await deleteZone(id);
        if (type === 'shipping') await deleteShippingMethod(id);
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted.`);
    }

    const renderView = () => {
        switch (activeView) {
            case 'dashboard': return <AdminDashboard />;
            case 'users': return <ManageUsers />;
            case 'products': return <ManageProducts />;
            case 'orders': return <ManageOrders />;
            case 'banners': return <ManageBanners />;
            case 'zones': return <ManageSimpleType title="Manage Zones" items={zones} onSave={(item) => handleSave('zone', item)} onDelete={(id) => handleDelete('zone', id)} form={ZoneForm} />;
            case 'shipping': return <ManageSimpleType title="Manage Shipping Methods" items={shippingMethods} onSave={(item) => handleSave('shipping', item)} onDelete={(id) => handleDelete('shipping', id)} form={ShippingMethodForm} />;
            case 'history': return <OrderHistory />;
            default: return <AdminDashboard />;
        }
    };
    
    return (
        <DashboardLayout
            sidebarLinks={sidebarLinks}
            activeView={activeView}
            setActiveView={setActiveView}
            title="Admin"
        >
            {renderView()}
        </DashboardLayout>
    );
};

export default AdminPanel;
