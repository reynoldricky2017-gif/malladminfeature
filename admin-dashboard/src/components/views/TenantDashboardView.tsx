import React, { useState } from 'react';
import { 
  Store as StoreIcon, 
  ShoppingBag, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Star, 
  TrendingUp,
  PackageCheck,
  RefreshCw,
  Users
} from 'lucide-react';
import { MOCK_STORES, MOCK_ORDERS, MOCK_RESERVATIONS } from '../../data/mockData';
import { 
  fetchStoresFromSupabase, 
  fetchProductsFromSupabase, 
  fetchOrdersFromSupabase, 
  fetchReservationsFromSupabase 
} from '../../services/supabaseService';
import { Store, Order, Reservation } from '../../types';

export const TenantDashboardView: React.FC = () => {
  const [storesList, setStoresList] = useState<Store[]>(MOCK_STORES);
  const [selectedStoreId, setSelectedStoreId] = useState(MOCK_STORES[0].id);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [reservations, setReservations] = useState<Reservation[]>(MOCK_RESERVATIONS);
  const [inventory, setInventory] = useState([
    { id: '1', name: 'Flagship Hoodie', category: 'Fashion', stock: 4, minStock: 5, price: '₹4,999' },
    { id: '2', name: 'Luxury Leather Sneakers', category: 'Footwear', stock: 12, minStock: 3, price: '₹12,499' },
    { id: '3', name: 'Cotton Crew Neck T-Shirt', category: 'Fashion', stock: 2, minStock: 10, price: '₹1,999' },
    { id: '4', name: 'Denim Jacket Special Edition', category: 'Fashion', stock: 18, minStock: 4, price: '₹8,999' },
  ]);

  // Load initial store list, orders, reservations
  React.useEffect(() => {
    let isMounted = true;
    const loadTenantData = async () => {
      try {
        const [storesRes, ordersRes, resRes] = await Promise.all([
          fetchStoresFromSupabase(),
          fetchOrdersFromSupabase(),
          fetchReservationsFromSupabase()
        ]);

        if (isMounted) {
          if (storesRes.data && storesRes.data.length > 0) {
            setStoresList(storesRes.data);
            setSelectedStoreId(storesRes.data[0].id);
          }
          if (ordersRes.data && ordersRes.isLive) {
            setOrders(ordersRes.data);
          }
          if (resRes.data && resRes.isLive) {
            setReservations(resRes.data);
          }
        }
      } catch (err) {
        console.warn('[TenantDashboardView] Supabase load error:', err);
      }
    };

    loadTenantData();
    return () => { isMounted = false; };
  }, []);

  // Dynamically load products for selected tenant store
  React.useEffect(() => {
    let isMounted = true;
    if (selectedStoreId) {
      fetchProductsFromSupabase(selectedStoreId).then(prodsRes => {
        if (isMounted) {
          if (prodsRes.data && prodsRes.data.length > 0) {
            const mappedInventory = prodsRes.data.map((p: any) => ({
              id: p.id,
              name: p.name || 'Boutique Product',
              category: p.category || 'Apparel',
              stock: typeof p.stock_quantity === 'number' ? p.stock_quantity : 15,
              minStock: 5,
              price: `₹${Number(p.price || 2999).toLocaleString()}`
            }));
            setInventory(mappedInventory);
          } else {
            const storeMatch = storesList.find(s => s.id === selectedStoreId);
            setInventory([
              { id: '1', name: `${storeMatch?.name || 'Store'} Flagship Item`, category: storeMatch?.category || 'Fashion', stock: 14, minStock: 5, price: '₹4,999' },
              { id: '2', name: `${storeMatch?.name || 'Store'} Premium Selection`, category: storeMatch?.category || 'Fashion', stock: 8, minStock: 3, price: '₹8,499' }
            ]);
          }
        }
      }).catch(err => {
        console.warn('[TenantDashboardView] Product fetch error:', err);
      });
    }
    return () => { isMounted = false; };
  }, [selectedStoreId, storesList]);

  // Dynamically load orders for selected tenant store
  React.useEffect(() => {
    let isMounted = true;
    if (selectedStoreId) {
      fetchOrdersFromSupabase(selectedStoreId).then(ordersRes => {
        if (isMounted) {
          if (ordersRes.data && ordersRes.isLive) {
            setOrders(ordersRes.data);
          } else {
            const storeMatch = storesList.find(s => s.id === selectedStoreId);
            const storeName = storeMatch?.name?.toLowerCase() || '';
            const filteredMock = MOCK_ORDERS.filter(o => 
              o.storeName.toLowerCase().includes(storeName) || storeName.includes(o.storeName.toLowerCase())
            );
            setOrders(filteredMock.length > 0 ? filteredMock : MOCK_ORDERS.slice(0, 3));
          }
        }
      }).catch(err => {
        console.warn('[TenantDashboardView] Orders fetch error:', err);
      });
    }
    return () => { isMounted = false; };
  }, [selectedStoreId, storesList]);

  // Dynamically load reservations for selected tenant store
  React.useEffect(() => {
    let isMounted = true;
    if (selectedStoreId) {
      fetchReservationsFromSupabase(selectedStoreId).then(resRes => {
        if (isMounted) {
          if (resRes.data && resRes.isLive) {
            setReservations(resRes.data);
          } else {
            const storeMatch = storesList.find(s => s.id === selectedStoreId);
            const storeName = storeMatch?.name?.toLowerCase() || '';
            const filteredMock = MOCK_RESERVATIONS.filter(r => 
              r.storeName.toLowerCase().includes(storeName) || storeName.includes(r.storeName.toLowerCase())
            );
            setReservations(filteredMock.length > 0 ? filteredMock : MOCK_RESERVATIONS.slice(0, 3));
          }
        }
      }).catch(err => {
        console.warn('[TenantDashboardView] Reservations fetch error:', err);
      });
    }
    return () => { isMounted = false; };
  }, [selectedStoreId, storesList]);

  const currentStore = storesList.find(s => s.id === selectedStoreId) || storesList[0] || MOCK_STORES[0];

  const handleUpdateOrderStatus = (orderId: string, newStatus: any) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const handleUpdateStock = (itemId: string, delta: number) => {
    setInventory(prev => prev.map(i => i.id === itemId ? { ...i, stock: Math.max(0, i.stock + delta) } : i));
  };

  return (
    <div className="space-y-6">
      
      {/* STORE SELECTION BAR */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold">
            <StoreIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Tenant Store Queue Manager</span>
            <h1 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
              <span>{currentStore.name}</span>
              <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {currentStore.floor} • {currentStore.category}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-500 font-semibold">Switch Tenant Boutique:</span>
          <select
            value={selectedStoreId}
            onChange={e => setSelectedStoreId(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-slate-50"
          >
            {storesList.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.floor})</option>
            ))}
          </select>
        </div>
      </div>

      {/* TENANT STATS METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Today's Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-bold text-slate-800">₹{currentStore.revenueToday.toLocaleString()}</p>
          <span className="text-xs text-emerald-600 font-semibold">+18.4% vs yesterday</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Active Queue</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-xl font-bold text-slate-800">{orders.filter(o => o.status !== 'Completed').length} Orders</p>
          <span className="text-xs text-slate-500">Avg Prep: 12 mins</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Fitting Reservations</span>
            <Calendar className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-xl font-bold text-slate-800">{reservations.length} Appointments</p>
          <span className="text-xs text-purple-600 font-semibold">2 Next Hour</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Customer Rating</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          </div>
          <p className="text-xl font-bold text-slate-800">{currentStore.rating} / 5.0</p>
          <span className="text-xs text-slate-500">Based on 142 reviews</span>
        </div>
      </div>

      {/* TWO COLUMN GRID: ORDERS & FITTING ROOM QUEUE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* IN-MALL ORDERS QUEUE */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-800 text-sm">Concierge Delivery Orders Queue</h3>
            </div>
            <span className="text-xs bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full">Live Feed</span>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 4).map(order => (
              <div key={order.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-800">{order.customerName}</span>
                    <span className="text-[10px] font-mono text-slate-400">({order.orderNumber})</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{order.itemsList.join(', ')}</p>
                  <span className="text-[10px] text-slate-400">{order.timestamp} • {order.orderType}</span>
                </div>

                <div className="flex flex-col items-end space-y-1.5">
                  <span className="font-bold text-xs text-slate-800">₹{order.totalAmount}</span>
                  <div className="flex space-x-1">
                    {order.status === 'Pending' && (
                      <button 
                        onClick={() => handleUpdateOrderStatus(order.id, 'Processing')}
                        className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded"
                      >
                        Accept
                      </button>
                    )}
                    {order.status === 'Processing' && (
                      <button 
                        onClick={() => handleUpdateOrderStatus(order.id, 'Completed')}
                        className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded"
                      >
                        Complete
                      </button>
                    )}
                    {order.status === 'Completed' && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded">Ready</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FITTING ROOM SUITE RESERVATIONS */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h3 className="font-bold text-slate-800 text-sm">Fitting Suite Appointments</h3>
            </div>
            <span className="text-xs bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full">VIP Lounges</span>
          </div>

          <div className="space-y-3">
            {reservations.slice(0, 4).map(res => (
              <div key={res.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-800">{res.guestName}</span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.5 rounded">{res.partySize} Guests</span>
                  </div>
                  <p className="text-xs text-slate-600">Slot: <strong>{res.timeSlot}</strong> ({res.date})</p>
                  {res.specialRequest && <span className="text-[10px] text-amber-600 italic">"{res.specialRequest}"</span>}
                </div>

                <span className="px-2 py-1 bg-purple-600 text-white text-[10px] font-bold rounded-lg">
                  {res.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* INVENTORY & STOCK ALERT MANAGER */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-slate-800 text-sm">Store Inventory & Stock Alerts</h3>
          </div>
          <span className="text-xs text-slate-400">Real-time Stock Monitor</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="p-3">Item Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Current Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Stock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {inventory.map(item => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-semibold text-slate-800">{item.name}</td>
                    <td className="p-3 text-slate-500">{item.category}</td>
                    <td className="p-3 font-semibold">{item.price}</td>
                    <td className="p-3 font-bold">{item.stock} units</td>
                    <td className="p-3">
                      {isLow ? (
                        <span className="bg-rose-50 text-rose-600 font-bold px-2 py-0.5 rounded text-[10px] inline-flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Low Stock</span>
                        </span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded text-[10px]">In Stock</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1.5">
                      <button 
                        onClick={() => handleUpdateStock(item.id, -1)}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 font-bold rounded text-slate-700 cursor-pointer"
                      >
                        -1
                      </button>
                      <button 
                        onClick={() => handleUpdateStock(item.id, 5)}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold rounded text-xs cursor-pointer"
                      >
                        +5 Stock
                      </button>
                      <button 
                        onClick={() => {
                          fetch('http://localhost:5000/api/inventory/reorder', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ storeName: storesList.find(s => s.id === selectedStoreId)?.name || 'Tenant Store', itemName: item.name, quantity: 50 })
                          });
                          alert(`Restock request for ${item.name} sent to admin dispatch queue!`);
                        }}
                        className="px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 font-bold rounded text-xs cursor-pointer border border-amber-200"
                      >
                        📦 Request Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
