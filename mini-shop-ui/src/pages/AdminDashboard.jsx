import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { getRolesFromToken } from '../utils/auth'; // Import your auth helper

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [reports, setReports] = useState({
        daily: 0,
        monthly: 0,
        yearly: 0,
        topProducts: [],
        lowStockProducts: [],
        rangeIncome: null
    });
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // --- URL PROTECTION LOGIC ---
        const token = localStorage.getItem('token');
        const roles = getRolesFromToken();
        const isAdmin = roles.some(r => r.includes("ADMIN"));

        if (!token || !isAdmin) {
            // Kick user out if not an Admin
            toast.error("Access Denied: Admins Only");
            navigate('/pos'); 
            return;
        }

        fetchInitialReports();
    }, [navigate]);

    const fetchInitialReports = async () => {
        try {
            setLoading(true);
            const incomeRes = await api.get('/reports/income');
            const topRes = await api.get('/reports/top-products?limit=5');
            
            const productsRes = await api.get('/products/all?size=100');
            const allProducts = productsRes.data?.data?.content || [];
           const lowStock = allProducts.filter(p => (p.inventory ?? 0) <= 5);

            const incomeData = incomeRes.data?.data || {};

            setReports(prev => ({
                ...prev,
                daily: incomeData.dailyIncome || 0,
                monthly: incomeData.monthlyIncome || 0,
                yearly: incomeData.yearlyIncome || 0,
                topProducts: topRes.data?.data || [],
                lowStockProducts: lowStock
            }));
        } catch (err) {
            console.error("Report Error:", err);
            toast.error("Failed to load reports");
        } finally {
            setLoading(false);
        }
    };

    const handleRangeSearch = async (e) => {
        e.preventDefault();
        if (!dateRange.start || !dateRange.end) return;
        try {
            const res = await api.get(`/reports/income/range?start=${dateRange.start}&end=${dateRange.end}`);
            setReports(prev => ({ ...prev, rangeIncome: res.data.data }));
            toast.success("Range updated");
        } catch (err) {
            toast.error("Error fetching range income");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        toast.success("Logged out successfully");
        navigate('/login');
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <p className="font-black text-gray-300 animate-pulse uppercase tracking-[1em]">Analysing...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
            <div className="max-w-6xl mx-auto">
                
                {/* --- NAVIGATION BAR --- */}
                <div className="flex justify-between items-center mb-10 bg-white p-4 rounded-[2rem] shadow-sm border border-gray-100">
                    <div className="flex gap-2 px-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Reports Online</span>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => navigate('/pos')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">POS Screen</button>
                        <button onClick={() => navigate('/transactions')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">History</button>
                        <button onClick={() => navigate('/inventory')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Inventory</button>
                        <button onClick={handleLogout} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Logout</button>
                    </div>
                </div>

                {/* Header Area */}
                <div className="mb-10">
                    <h1 className="text-6xl font-black italic tracking-tighter uppercase leading-tight">Income</h1>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em]">Sales Performance & Analytics</p>
                </div>

                {/* INCOME CARDS SECTION */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-b-8 border-green-500">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Today's Cash</p>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tighter">{Number(reports.daily).toLocaleString()} Ks</h2>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-b-8 border-blue-500">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-2">This Month</p>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tighter">{Number(reports.monthly).toLocaleString()} Ks</h2>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border-b-8 border-purple-500">
                        <p className="text-[10px] font-black text-gray-400 uppercase mb-2">Yearly Revenue</p>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tighter">{Number(reports.yearly).toLocaleString()} Ks</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        {/* Range Filter */}
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                            <p className="text-[10px] font-black text-gray-400 uppercase mb-6 tracking-widest">Custom Date Range Search</p>
                            <form onSubmit={handleRangeSearch} className="flex flex-wrap md:flex-nowrap gap-4 items-end">
                                <div className="flex-1 min-w-[150px]">
                                    <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Start Date</label>
                                    <input type="date" className="w-full p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold outline-none focus:ring-2 ring-blue-500" value={dateRange.start} onChange={(e) => setDateRange({...dateRange, start: e.target.value})} />
                                </div>
                                <div className="flex-1 min-w-[150px]">
                                    <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">End Date</label>
                                    <input type="date" className="w-full p-4 bg-gray-50 border-none rounded-2xl text-sm font-bold outline-none focus:ring-2 ring-blue-500" value={dateRange.end} onChange={(e) => setDateRange({...dateRange, end: e.target.value})} />
                                </div>
                                <button type="submit" className="bg-black text-white px-10 py-4 rounded-2xl font-black text-xs uppercase hover:bg-gray-800 transition-all shadow-lg shadow-gray-200">Search</button>
                            </form>
                            {reports.rangeIncome !== null && (
                                <div className="mt-8 p-6 bg-blue-600 rounded-3xl text-white shadow-xl shadow-blue-100">
                                    <p className="text-[10px] font-black uppercase text-blue-200 mb-1">Period Total Income</p>
                                    <span className="text-4xl font-black tracking-tighter">{Number(reports.rangeIncome).toLocaleString()} Ks</span>
                                </div>
                            )}
                        </div>

                        {/* Top Selling Products Table */}
                        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-8 border-b border-gray-50 bg-gray-50/50">
                                <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest">Top Selling Products</h3>
                            </div>
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-50 text-gray-400">
                                        <th className="p-6 text-[10px] font-black uppercase">Product Name</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-center">Qty Sold</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-right">Total Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {reports.topProducts.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition-all">
                                            <td className="p-6 font-bold uppercase text-xs text-gray-700 italic">{item.name}</td>
                                            <td className="p-6 text-center text-xs font-black">{item.totalSold}</td>
                                            <td className="p-6 text-right text-green-600 font-black text-lg tracking-tighter">{Number(item.totalRevenue).toLocaleString()} Ks</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Stock Alerts */}
                    <div className="space-y-6">
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest">Stock Alerts</h3>
                                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black">{reports.lowStockProducts.length}</span>
                            </div>
                            <div className="space-y-4">
                                {reports.lowStockProducts.length > 0 ? (
                                    reports.lowStockProducts.map((p, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-5 bg-red-50/50 rounded-3xl border border-red-100">
                                            <div>
                                                <p className="text-xs font-black text-gray-900 uppercase italic leading-none">{p.name}</p>
                                                <p className="text-[9px] font-bold text-red-400 uppercase mt-1">Refill Required</p>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-2xl font-black text-red-600 tracking-tighter">{p.inventory}</span>
                                                <span className="text-[9px] font-bold text-red-600 ml-1 uppercase">left</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10">
                                        <p className="text-[10px] font-black text-green-500 uppercase">Inventory Healthy ✅</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <p className="text-center mt-12 text-[9px] font-black text-gray-300 uppercase tracking-[0.8em]">End of Report</p>
            </div>
        </div>
    );
};

export default AdminDashboard;