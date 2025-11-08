import React, { useState, useMemo } from 'react';
import { useAppContext } from './App';
import { MenuIcon, CloseIcon, DashboardIcon, ProductIcon, OrderIcon, LogoutIcon } from './components/common/Icons';
import { OrderStatus, Product, Order } from './types';
import Modal from './components/common/Modal';

// --- Reusable Components ---

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
        <div className="bg-purple-500 text-white p-3 rounded-full">{icon}</div>
        <div>
            <p className="text-gray-500 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
    </div>
);

const getStatusColor = (status: OrderStatus) => {
    switch (status) {
        case OrderStatus.DELIVERED: return 'bg-green-100 text-green-800';
        case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
        case OrderStatus.PROCESSING: return 'bg-blue-100 text-blue-800';
        case OrderStatus.OUT_FOR_DELIVERY: return 'bg-indigo-100 text-indigo-800';
        case OrderStatus.CANCELLED: return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

type VendorView = 'dashboard' | 'products' | 'orders';

// --- Form Component ---

// FIX: Aligned component with current data model, removing outdated 'distributorId' and correctly handling 'zoneIds' for new products.
const ProductForm: React.FC<{ product: Product | null; onSave: (product: any) => Promise<void>; onClose: () => void; zoneId?: string; }> = ({ product, onSave, onClose, zoneId }) => {
    const { categories } = useAppContext();
    const [formData, setFormData] = useState({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price || 0,
        stock: product?.stock || 0,
        imageUrl: product?.imageUrl || 'https://picsum.photos/400/300',
        categoryId: product?.categoryId || categories[0]?.id || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: (name === 'price' || name === 'stock') ? parseFloat(value) : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // FIX: Construct a valid product object with zoneIds, omitting the legacy distributorId.
        const productData = { ...product, ...formData, zoneIds: product?.zoneIds || (zoneId ? [zoneId] : []) };
        await onSave(productData);
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Product Name" className="w-full p-2 border rounded" required />
            <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" className="w-full p-2 border rounded" required />
            <input name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Price" className="w-full p-2 border rounded" required />
            <input name="stock" type="number" value={formData.stock} onChange={handleChange} placeholder="Stock" className="w-full p-2 border rounded" required />
            <select name="categoryId" value={formData.categoryId} onChange={handleChange} className="w-full p-2 border rounded">
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <div className="flex justify-end space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-500 text-white rounded">Save</button>
            </div>
        </form>
    );
};


// --- Main Panel Component ---

const VendorPanel: React.FC = () => {
    const { currentUser, logout, products, orders, users, addProduct, updateProduct, deleteProduct, showToast } = useAppContext();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeView, setActiveView] = useState<VendorView>('dashboard');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // FIX: Corrected product filtering logic to use `zoneIds` array instead of the obsolete `distributorId`.
    const vendorProducts = useMemo(() => currentUser?.zoneId ? products.filter(p => p.zoneIds.includes(currentUser.zoneId!)) : [], [products, currentUser]);
    const vendorProductIds = useMemo(() => vendorProducts.map(p => p.id), [vendorProducts]);
    
    const vendorOrders = useMemo(() => orders.filter(o => 
        o.items.some(item => vendorProductIds.includes(item.productId))
    ), [orders, vendorProductIds]);

    const totalRevenue = vendorOrders.filter(o => o.status === OrderStatus.DELIVERED)
        .reduce((sum, order) => {
            const vendorItemsTotal = order.items
                .filter(item => vendorProductIds.includes(item.productId))
                .reduce((itemSum, item) => itemSum + item.price * item.quantity, 0);
            return sum + vendorItemsTotal;
        }, 0);

    const handleAddProduct = () => { setEditingProduct(null); setIsModalOpen(true); };
    const handleEditProduct = (product: Product) => { setEditingProduct(product); setIsModalOpen(true); };
    const handleDeleteProduct = async (product: Product) => {
        if (window.confirm(`Are you sure you want to delete ${product.name}?`)) {
            await deleteProduct(product.id);
            showToast(`${product.name} deleted.`);
        }
    };
    // FIX: Modified `handleSaveProduct` to correctly handle product data without legacy fields.
    const handleSaveProduct = async (productData: any) => {
        const { id, ...dataToSave } = productData;
        if(editingProduct) {
            await updateProduct({ ...dataToSave, id: editingProduct.id });
            showToast(`${dataToSave.name} updated.`);
        } else {
            await addProduct(dataToSave);
            showToast(`${dataToSave.name} added.`);
        }
    };

    const renderView = () => {
        switch (activeView) {
            case 'dashboard': return (
                <div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        <StatCard title="My Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={<DashboardIcon className="h-6 w-6"/>} />
                        <StatCard title="My Orders" value={vendorOrders.length} icon={<OrderIcon className="h-6 w-6"/>} />
                        <StatCard title="My Products" value={vendorProducts.length} icon={<ProductIcon className="h-6 w-6"/>} />
                    </div>
                     <div className="bg-white p-6 rounded-lg shadow-md mt-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">My Recent Orders</h2>
                        <OrderTable title="" data={vendorOrders.slice(0, 5)} />
                    </div>
                </div>
            );
            case 'products': return <ProductTable title="My Products" data={vendorProducts} onAdd={handleAddProduct} onEdit={handleEditProduct} onDelete={handleDeleteProduct} />;
            case 'orders': return <OrderTable title="My Orders" data={vendorOrders} />;
            default: return null;
        }
    };
    
    const navItems = [
        { name: 'Dashboard', icon: <DashboardIcon className="h-5 w-5" />, view: 'dashboard' as VendorView },
        { name: 'My Products', icon: <ProductIcon className="h-5 w-5" />, view: 'products' as VendorView },
        { name: 'Orders', icon: <OrderIcon className="h-5 w-5" />, view: 'orders' as VendorView },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className={`fixed inset-y-0 left-0 bg-gray-800 text-white w-64 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out z-30`}>
                <div className="p-4 flex items-center justify-between"><h1 className="text-2xl font-bold">Vendor Panel</h1><button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white"><CloseIcon className="h-6 w-6" /></button></div>
                <nav className="mt-8">
                    {navItems.map(item => ( <a key={item.name} href="#" onClick={(e) => { e.preventDefault(); setActiveView(item.view); setSidebarOpen(false); }} className={`flex items-center space-x-3 px-4 py-3 transition-colors ${activeView === item.view ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>{item.icon}<span>{item.name}</span></a>))}
                    <a href="#" onClick={logout} className="flex items-center space-x-3 px-4 py-3 hover:bg-gray-700 transition-colors"><LogoutIcon className="h-5 w-5" /><span>Logout</span></a>
                </nav>
            </aside>
            <div className="flex-1 flex flex-col lg:ml-64">
                <header className="bg-white shadow-md p-4 flex items-center justify-between">
                    <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-700"><MenuIcon className="h-6 w-6" /></button>
                    <h2 className="text-xl font-semibold text-gray-800 capitalize">{activeView.replace('products', 'My Products')}</h2>
                    <div className="flex items-center space-x-4">
                        <span className="hidden sm:block">{currentUser?.name}</span>
                        <img src={currentUser?.avatar} alt="Vendor" className="h-10 w-10 rounded-full" />
                        <button onClick={logout} className="text-gray-600 hover:text-red-500 transition-colors" aria-label="Logout"><LogoutIcon className="h-6 w-6" /></button>
                    </div>
                </header>
                <main className="flex-1 p-6 overflow-y-auto">{renderView()}</main>
            </div>
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
                {currentUser && <ProductForm product={editingProduct} onSave={handleSaveProduct} onClose={() => setIsModalOpen(false)} zoneId={currentUser.zoneId} />}
            </Modal>
        </div>
    );
};

// --- Table Components ---

const ProductTable: React.FC<{ title: string; data: Product[]; onAdd: () => void; onEdit: (p: Product) => void; onDelete: (p: Product) => void; }> = ({ title, data, onAdd, onEdit, onDelete }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold text-gray-800">{title}</h2><button onClick={onAdd} className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600">Add New Product</button></div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="bg-gray-50 border-b"><th className="p-3">ID</th><th className="p-3">Name</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Actions</th></tr></thead>
                    <tbody>
                        {data.map(item => (
                            <tr key={item.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{item.id}</td><td className="p-3">{item.name}</td><td className="p-3">${item.price.toFixed(2)}</td><td className="p-3">{item.stock}</td>
                                <td className="p-3 space-x-2 whitespace-nowrap"><button onClick={() => onEdit(item)} className="text-blue-500 hover:underline">Edit</button><button onClick={() => onDelete(item)} className="text-red-500 hover:underline">Delete</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const OrderTable: React.FC<{ title: string; data: Order[] }> = ({ title, data }) => {
    const { showToast, users } = useAppContext();
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            {title && <h2 className="text-xl font-bold text-gray-800 mb-4">{title}</h2>}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="bg-gray-50 border-b"><th className="p-3">ID</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
                    <tbody>
                        {data.map(item => (
                            <tr key={item.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{item.id}</td><td className="p-3">{users.find(u => u.id === item.customerId)?.name}</td><td className="p-3">${item.total.toFixed(2)}</td>
                                <td className="p-3"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>{item.status.replace(/_/g, ' ')}</span></td>
                                <td className="p-3 space-x-2"><button onClick={() => showToast('Feature not yet implemented.')} className="text-blue-500 hover:underline">View Details</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default VendorPanel;
