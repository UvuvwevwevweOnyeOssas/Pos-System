import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { getRolesFromToken } from '../utils/auth';

const TransactionHistory = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDate, setSelectedDate] = useState("");

    // Get roles and check for Admin status
    const roles = getRolesFromToken();
    const isAdmin = roles.some(r => r.includes("ADMIN"));

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get('/orders/all-orders');
            const data = response.data?.data || [];
            
            const sortedData = [...data].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
            setOrders(sortedData);

            if (sortedData.length > 0) {
                const latestDate = new Date(sortedData[0].orderDate).toLocaleDateString();
                setSelectedDate(latestDate);
            }
        } catch (err) {
            toast.error("Failed to load ledger");
        } finally {
            setLoading(false);
        }
    };

    // --- LOGOUT FUNCTION ---
    const handleLogout = () => {
        localStorage.removeItem('token');
        toast.success("Logged out successfully");
        navigate('/login');
    };

    const allUniqueDates = [...new Set(orders.map(o => new Date(o.orderDate).toLocaleDateString()))];

    const currentDisplayOrders = orders.filter(order => {
        const dateStr = new Date(order.orderDate).toLocaleDateString();
        const search = searchTerm.toLowerCase();
        const itemsStr = order.items?.map(i => i.productName).join(' ').toLowerCase() || "";
        const timeStr = new Date(order.orderDate).toLocaleTimeString().toLowerCase();

        const matchesDate = dateStr === selectedDate;
        const matchesSearch = itemsStr.includes(search) || timeStr.includes(search);
        
        return matchesDate && matchesSearch;
    });

    const dailyTotal = currentDisplayOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
    const orderCount = currentDisplayOrders.length;

    if (loading) return <div className="p-20 text-center font-black animate-pulse text-gray-400">LOADING...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
            <div className="max-w-5xl mx-auto">
                
                {/* --- NAVIGATION BAR --- */}
                <div className="flex justify-between items-center mb-10 bg-white p-4 rounded-[2rem] shadow-sm border border-gray-100">
                    <div className="flex gap-2 px-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest">System Online</span>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => navigate('/pos')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">POS Screen</button>
                        
                        {/* ONLY SHOW ADMIN DASHBOARD IF USER IS ADMIN */}
                        {isAdmin && (
                            <button onClick={() => navigate('/admin-dashboard')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Admin Dashboard</button>
                        )}

                        <button onClick={() => navigate('/inventory')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Inventory</button>
                        
                        {/* LOGOUT BUTTON */}
                        <button onClick={handleLogout} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Logout</button>
                    </div>
                </div>

                {/* Header Area */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-6xl font-black italic tracking-tighter uppercase">Transaction</h1>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em]">Cash Transaction Records</p>
                    </div>
                </div>

                {/* Dashboard: Date Selection, Search, and Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {/* Date Selector */}
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Select Business Day</label>
                        <select 
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full bg-transparent font-bold text-lg outline-none cursor-pointer"
                        >
                            {allUniqueDates.map(date => (
                                <option key={date} value={date}>{date}</option>
                            ))}
                        </select>
                    </div>

                    {/* Super Search */}
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Filter Current Day</label>
                        <input 
                            type="text" 
                            placeholder="Search time or item..."
                            className="w-full bg-transparent font-bold text-lg outline-none placeholder:text-gray-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Daily Total & Order Count Display */}
                    <div className="bg-black p-6 rounded-[2rem] shadow-xl text-white flex justify-between items-center">
                        <div>
                            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Total Cash</label>
                            <div className="text-3xl font-black tracking-tighter text-green-400">
                                {dailyTotal.toLocaleString()} Ks
                            </div>
                        </div>
                        <div className="text-right border-l border-gray-800 pl-6">
                            <label className="text-[10px] font-black text-gray-400 uppercase mb-1 block">Orders</label>
                            <div className="text-3xl font-black tracking-tighter text-white">
                                {orderCount}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="p-8 text-[11px] font-black text-gray-400 uppercase">Clock Time</th>
                                <th className="p-8 text-[11px] font-black text-gray-400 uppercase">Items Sold</th>
                                <th className="p-8 text-[11px] font-black text-gray-400 uppercase text-right">Cash Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {currentDisplayOrders.length > 0 ? (
                                currentDisplayOrders.map((order, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-all">
                                        <td className="p-8">
                                            <p className="font-black text-gray-900 text-sm italic">
                                                {new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </td>
                                        <td className="p-8">
                                            <p className="text-xs font-bold text-gray-500 leading-relaxed">
                                                {order.items?.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                                            </p>
                                        </td>
                                        <td className="p-8 text-right">
                                            <span className="text-xl font-black text-gray-900 tracking-tighter">
                                                {Number(order.totalAmount || 0).toLocaleString()} Ks
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="p-32 text-center">
                                        <p className="text-4xl font-black text-gray-100 uppercase italic">No Matches</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                <p className="text-center mt-10 text-[9px] font-black text-gray-300 uppercase tracking-[0.8em]">End of Ledger</p>
            </div>
        </div>
    );
};

export default TransactionHistory;