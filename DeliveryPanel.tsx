import React, { useState, useMemo } from 'react';
import { useAppContext } from '../App';
import { Order, OrderStatus } from '../types';
import { MenuIcon, CloseIcon, TruckIcon, LogoutIcon, UserIcon, CheckCircleIcon } from './common/Icons';

type DeliveryView = 'assigned' | 'history';

const DeliveryPanel: React.FC = () => {
    const { currentUser, logout, orders, users, updateOrder, showToast } = useAppContext();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeView, setActiveView] = useState<DeliveryView>('assigned');

    const assignedDeliveries = useMemo(() =>
        orders.filter(o =>
            o.deliveryManId === currentUser?.id && o.status === OrderStatus.OUT_FOR_DELIVERY
        ), [orders, currentUser]);

    const deliveryHistory = useMemo(() =>
        orders.filter(o =>
            o.deliveryManId === currentUser?.id && o.status === OrderStatus.DELIVERED
        ), [orders, currentUser]);
        
    const handleMarkAsDelivered = (order: Order) => {
        updateOrder({ ...order, status: OrderStatus.DELIVERED });
        showToast(`Order #${order.id} marked as delivered!`);
    };

    const renderView = () => {
        switch (activeView) {
            case 'assigned':
                return <DeliveryList title="Assigned Deliveries" orders={assignedDeliveries} onMarkDelivered={handleMarkAsDelivered} />;
            case 'history':
                return <DeliveryList title="Delivery History" orders={deliveryHistory} />;
        }
    };
    
    const navItems = [
        { name: 'Assigned Deliveries', icon: <TruckIcon className="h-5 w-5" />, view: 'assigned' as DeliveryView },
        { name: 'Delivery History', icon: <CheckCircleIcon className="h-5 w-5" />, view: 'history' as DeliveryView },
    ];

    return (
         <div className="flex h-screen bg-gray-100">
            <aside className={`fixed inset-y-0 left-0 bg-gray-800 text-white w-64 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out z-30`}>
                <div className="p-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Delivery</h1>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white"><CloseIcon className="h-6 w-6" /></button>
                </div>
                <nav className="mt-8">
                    {navItems.map(item => (
                         <a key={item.name} href="#" onClick={(e) => { e.preventDefault(); setActiveView(item.view); setSidebarOpen(false); }}
                         className={`flex items-center space-x-3 px-4 py-3 transition-colors ${activeView === item.view ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>
                           {item.icon}<span>{item.name}</span>
                       </a>
                    ))}
                    <a href="#" onClick={logout} className="flex items-center space-x-3 px-4 py-3 hover:bg-gray-700 transition-colors">
                        <LogoutIcon className="h-5 w-5" /><span>Logout</span>
                    </a>
                </nav>
            </aside>
            <div className="flex-1 flex flex-col lg:ml-64">
                <header className="bg-white shadow-md p-4 flex items-center justify-between">
                    <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-700"><MenuIcon className="h-6 w-6" /></button>
                    <h2 className="text-xl font-semibold text-gray-800 capitalize">{activeView.replace('assigned', 'Assigned Deliveries').replace('history', 'Delivery History')}</h2>
                    <div className="flex items-center space-x-4">
                        <span className="hidden sm:block">{currentUser?.name}</span>
                        <img src={currentUser?.avatar} alt="Delivery Person" className="h-10 w-10 rounded-full" />
                        <button onClick={logout} className="text-gray-600 hover:text-red-500 transition-colors" aria-label="Logout">
                            <LogoutIcon className="h-6 w-6" />
                        </button>
                    </div>
                </header>
                <main className="flex-1 p-6 overflow-y-auto">{renderView()}</main>
            </div>
        </div>
    );
};

const DeliveryList: React.FC<{ title: string; orders: Order[]; onMarkDelivered?: (order: Order) => void }> = ({ title, orders, onMarkDelivered }) => {
    const { users } = useAppContext();
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
            {orders.length === 0 ? <p className="text-gray-500">No orders found.</p> : (
                <div className="space-y-4">
                    {orders.map(order => (
                        <div key={order.id} className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between sm:items-center">
                            <div>
                                <p className="font-bold text-lg">Order #{order.id}</p>
                                <p className="text-gray-600">Customer: {users.find(u => u.id === order.customerId)?.name}</p>
                                <p className="text-gray-600">Address: {order.deliveryAddress}</p>
                            </div>
                            {onMarkDelivered && (
                                 <button
                                    onClick={() => onMarkDelivered(order)} 
                                    className="mt-4 sm:mt-0 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
                                    Mark as Delivered
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DeliveryPanel;
