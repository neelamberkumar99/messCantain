import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import GlobalHeader from '../../components/GlobalHeader';
import { orderService } from '../../api/index';

const StudentOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch orders on component mount
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await orderService.getMyOrders();
        setOrders(response.orders || []);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Get the most recent active order
  const activeOrder = orders.find(o => o.status === 'pending' || o.status === 'in-prep' || o.status === 'ready');
  const completedOrders = orders.filter(o => o.status === 'fulfilled' || o.status === 'delivered' || o.status === 'completed');

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'pending':
      case 'in-prep':
        return { badge: 'bg-amber-100 text-amber-700', progress: 'w-1/3' };
      case 'ready':
        return { badge: 'bg-blue-100 text-blue-700', progress: 'w-2/3' };
      case 'fulfilled':
      case 'delivered':
      case 'completed':
        return { badge: 'bg-green-100 text-green-700', progress: 'w-full' };
      default:
        return { badge: 'bg-slate-100 text-slate-700', progress: 'w-1/4' };
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <Sidebar role="student" />
      <GlobalHeader title="My Orders" role="Student" />

      <main className="ml-72 pt-24 px-8 pb-12">
        <header className="mb-10">
          <h2 className="text-4xl font-extrabold text-on-surface tracking-tight leading-tight">Order Portfolio</h2>
          <p className="text-on-surface-variant mt-2 text-lg">Real-time tracking of your active culinary requests and transaction history.</p>
        </header>

        {/* Error Message */}
        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl text-sm font-bold flex items-center gap-2">
            <span className="material-symbols-outlined">error</span>
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin text-4xl mb-4">⏳</div>
              <p className="text-slate-500 font-bold">Loading your orders...</p>
            </div>
          </div>
        ) : (
          <>
            

            {/* Order History */}
            <section className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-slate-50">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-2xl font-bold tracking-tight">Recent Transactions</h3>
                <span className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {orders.length} Orders
                </span>
              </div>
              
              {orders.length === 0 ? (
                <div className="p-12 text-center">
                  <span className="material-symbols-outlined text-6xl text-slate-200 mb-4 block">shopping_bag</span>
                  <p className="text-slate-400 font-bold">No orders yet. Start by placing an order from the canteen!</p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="py-6 pl-8 text-[10px] font-black uppercase tracking-widest text-slate-400">Order ID</th>
                      <th className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Items</th>
                      <th className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</th>
                      <th className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                      <th className="py-6 pr-8 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {orders.map((order) => (
                      <tr key={order._id || order.id} className="group hover:bg-slate-50 transition-colors border-t border-slate-50">
                        <td className="py-6 pl-8 font-black text-primary">#{order._id?.slice(-6) || order.id}</td>
                        <td className="py-6 font-bold text-slate-900">
                          <div className="flex flex-col gap-1">
                            {order.items?.map((i, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-slate-600">{i.itemId?.name || 'Item'}</span>
                                <span className="text-[10px] text-slate-400 font-normal">({i.quantity}x ₹{i.price})</span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-6 font-black text-slate-900">₹{(order.totalAmount || 0).toFixed(2)}</td>
                        <td className="py-6 text-slate-500 font-medium">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="py-6 pr-8 text-right">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            order.status?.toLowerCase() === 'fulfilled' || order.status?.toLowerCase() === 'delivered' ? 'bg-green-100 text-green-700' : 
                            order.status?.toLowerCase() === 'ready' ? 'bg-blue-100 text-blue-700' : 
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {order.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default StudentOrders;
