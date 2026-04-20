import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getRolesFromToken } from '../utils/auth';
import api from '../api/axiosConfig';

const Inventory = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [existingCategories, setExistingCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // SEARCH & PAGINATION STATE
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0); 
    const pageSize = 10; 

    const [newProduct, setNewProduct] = useState({
        name: '', brand: '', price: '', inventory: '',
        description: '', barcode: '', category: ''
    });

    // ROLE CHECK FOR ADMIN DASHBOARD
    const roles = getRolesFromToken();
    const isAdmin = roles.some(r => r.includes("ADMIN"));

    useEffect(() => {
        const token = localStorage.getItem('token');
        const isAuthorized = roles.some(r => r.includes("ADMIN") || r.includes("USER"));

        if (!token || !isAuthorized) {
            navigate('/login');
        } else {
            fetchInventory();
        }
    }, [navigate, currentPage, searchTerm]);

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const endpoint = searchTerm.trim() !== ''
                ? `/products/search?name=${searchTerm}&page=${currentPage}&size=${pageSize}`
                : `/products/all?page=${currentPage}&size=${pageSize}&sort=id,desc`;

            const response = await api.get(endpoint);
            const rootData = response.data?.data;

            if (rootData) {
                setProducts(rootData.content || []);
                if (rootData.page) {
                    setTotalPages(rootData.page.totalPages || 0);
                    setTotalProducts(rootData.page.totalElements || 0);
                }
            }
        } catch (err) {
            console.error("Fetch error:", err);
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

    const handleAddProduct = async (e) => {
        e.preventDefault();
        const payload = {
            ...newProduct,
            barcode: newProduct.barcode.trim() === "" ? null : newProduct.barcode.trim(),
            price: parseFloat(newProduct.price),
            inventory: parseInt(newProduct.inventory),
            category: { name: newProduct.category }
        };

        try {
            await api.post('/products/add', payload);
            toast.success("Product Added!");
            setNewProduct({ name: '', brand: '', price: '', inventory: '', description: '', barcode: '', category: '' });
            setShowForm(false);
            setCurrentPage(0); 
            setSearchTerm(''); 
            fetchInventory();
        } catch (err) {
            toast.error("Add failed. Ensure name is unique.");
        }
    };

    const handleUpdate = async (p) => {
        const updateData = {
            ...p,
            price: parseFloat(p.price),
            inventory: parseInt(p.inventory),
            barcode: p.barcode?.trim() === "" ? null : p.barcode,
            category: { name: p.category?.name || p.category }
        };
        try {
            await api.put(`/products/product/${p.id}/update`, updateData);
            toast.success("Updated!");
            setEditingId(null);
            fetchInventory();
        } catch (err) { toast.error("Update failed"); }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this item?")) {
            try {
                await api.delete(`/products/product/${id}/delete`);
                toast.success("Removed");
                fetchInventory();
            } catch (err) { toast.error("Error removing"); }
        }
    };

    const handleImageUpload = async (productId, files) => {
        if (!files || files.length === 0) return;
        const formData = new FormData();
        Array.from(files).forEach(file => formData.append('files', file));
        formData.append('productId', productId);
        try {
            toast.loading("Uploading...", { id: 'up' });
            await api.post('/images/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success("Uploaded!", { id: 'up' });
            fetchInventory();
        } catch (err) { toast.error("Upload failed", { id: 'up' }); }
    };

    const handleDeleteImage = async (imageId) => {
        if (window.confirm("Delete this image?")) {
            try {
                await api.delete(`/images/image/${imageId}/delete`);
                toast.success("Image deleted");
                fetchInventory();
            } catch (err) {
                toast.error("Failed to delete image");
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans text-gray-900">
            <div className="max-w-6xl mx-auto">
                
                {/* Header Navigation */}
                <div className="flex justify-between items-center mb-10 bg-white p-4 rounded-[2rem] shadow-sm border border-gray-100">
                    <div className="flex gap-2 px-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Inventory Live</span>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => navigate('/pos')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">POS Screen</button>
                        
                        {/* ONLY SHOW ADMIN DASHBOARD IF USER IS ADMIN */}
                        {isAdmin && (
                            <button onClick={() => navigate('/admin-dashboard')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Admin Dashboard</button>
                        )}

                        <button onClick={() => navigate('/transactions')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">History</button>
                        <button onClick={handleLogout} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Logout</button>
                    </div>
                </div>

                {/* Title and Search */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
                    <div>
                        <h1 className="text-6xl font-black italic tracking-tighter uppercase leading-tight">Inventory</h1>
                        <div className="flex items-center gap-3 mb-4">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em]">Myanmar Terminal (Ks)</p>
                            <span className="bg-black text-white px-3 py-1 rounded-full text-[9px] font-black uppercase">
                                Total Items: {totalProducts}
                            </span>
                        </div>
                        
                        <div className="relative w-full md:w-80 group">
                            <input 
                                type="text"
                                placeholder="Search by Product Name..."
                                className="w-full bg-white border border-gray-200 px-5 py-3 rounded-2xl text-xs font-bold outline-none focus:ring-2 ring-black transition-all group-hover:shadow-md"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(0);
                                }}
                            />
                            <span className="absolute right-4 top-3.5 opacity-30 text-[10px]">🔍</span>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setShowForm(!showForm)} 
                        className={`px-8 py-4 rounded-2xl font-black uppercase text-xs transition-all shadow-xl ${showForm ? 'bg-red-500 text-white' : 'bg-black text-white hover:scale-105'}`}
                    >
                        {showForm ? '✕ Close Form' : '+ Add New Item'}
                    </button>
                </div>

                {/* Add Product Form */}
                {showForm && (
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-gray-100 mb-12 animate-in fade-in slide-in-from-top-4">
                        <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <input placeholder="Product Name" className="p-4 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black" value={newProduct.name} onChange={(e) => setNewProduct({...newProduct, name: e.target.value})} required />
                            <input placeholder="Brand" className="p-4 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black text-blue-600" value={newProduct.brand} onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})} required />
                            <input placeholder="Price (Ks)" className="p-4 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black" value={newProduct.price} onChange={(e) => setNewProduct({...newProduct, price: e.target.value})} required />
                            <input placeholder="Stock Count" className="p-4 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black" value={newProduct.inventory} onChange={(e) => setNewProduct({...newProduct, inventory: e.target.value})} required />
                            <input placeholder="Barcode (Optional)" className="p-4 bg-gray-50 border-none rounded-2xl font-mono text-sm outline-none focus:ring-2 ring-black" value={newProduct.barcode} onChange={(e) => setNewProduct({...newProduct, barcode: e.target.value})} />
                            <div className="relative">
                                <input list="category-list" placeholder="Category" className="w-full p-4 bg-gray-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 ring-black" value={newProduct.category} onChange={(e) => setNewProduct({...newProduct, category: e.target.value})} required />
                                <datalist id="category-list">
                                    {existingCategories.map((cat, i) => <option key={i} value={cat} />)}
                                </datalist>
                            </div>
                            <textarea placeholder="Description" className="md:col-span-2 p-4 bg-gray-50 border-none rounded-2xl font-medium text-sm outline-none focus:ring-2 ring-black" value={newProduct.description} onChange={(e) => setNewProduct({...newProduct, description: e.target.value})} required />
                            <button type="submit" className="md:col-span-4 bg-black text-white py-5 rounded-2xl font-black uppercase text-sm shadow-xl hover:bg-gray-800 transition-all">Push to Database</button>
                        </form>
                    </div>
                )}

                {/* Inventory Table */}
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden mb-8 min-h-[400px]">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest">Item / Brand</th>
                                <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Images</th>
                                <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Barcode</th>
                                <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest text-center">Pricing & Stock</th>
                                <th className="p-8 text-[10px] font-black uppercase text-gray-400 tracking-widest text-right">Settings</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                        {loading ? (
                             <tr><td colSpan="5" className="p-20 text-center animate-pulse font-black text-gray-300 uppercase tracking-widest">Updating List...</td></tr>
                        ) : products.length === 0 ? (
                            <tr><td colSpan="5" className="p-20 text-center font-bold text-gray-400 uppercase tracking-widest">No products found matching "{searchTerm}"</td></tr>
                        ) : products.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="p-8">
                                    {editingId === p.id ? (
                                        <div className="space-y-2">
                                            <input className="border-2 border-black/5 p-3 rounded-xl w-full text-sm font-bold" value={p.name} onChange={(e) => setProducts(products.map(x => x.id === p.id ? {...x, name: e.target.value} : x))} />
                                            <input className="border-2 border-black/5 p-3 rounded-xl w-full text-xs text-blue-600 font-bold" value={p.brand} onChange={(e) => setProducts(products.map(x => x.id === p.id ? {...x, brand: e.target.value} : x))} />
                                        </div>
                                    ) : (
                                        <div className="group">
                                            <p className="font-black text-gray-900 uppercase text-sm italic tracking-tight">{p.name}</p>
                                            <p className="text-[10px] text-blue-600 font-black tracking-widest uppercase mt-1">{p.brand} | {p.category?.name || 'Manual'}</p>
                                        </div>
                                    )}
                                </td>

                                {/* IMAGE STATUS & DELETE COLUMN */}
                                <td className="p-8 text-center">
                                    {p.images && p.images.length > 0 ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[9px] font-black border border-green-100">✓ UPLOADED</span>
                                            <div className="flex flex-wrap justify-center gap-1">
                                                {p.images.map(img => (
                                                    <button 
                                                        key={img.id}
                                                        onClick={() => handleDeleteImage(img.id)}
                                                        className="w-5 h-5 bg-red-50 text-red-500 rounded-md text-[8px] flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                                                        title="Delete this image"
                                                    >✕</button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-[9px] font-black text-gray-300 border border-dashed border-gray-200 px-3 py-1 rounded-full uppercase">No Image</span>
                                    )}
                                </td>

                                <td className="p-8 text-center font-mono text-[10px] text-gray-400 italic">
                                    {editingId === p.id ? (
                                        <input className="border-2 border-black/5 p-2 rounded-lg w-32" value={p.barcode || ''} onChange={(e) => setProducts(products.map(x => x.id === p.id ? {...x, barcode: e.target.value} : x))} />
                                    ) : (
                                        p.barcode || "---"
                                    )}
                                </td>

                                <td className="p-8 text-center">
                                    {editingId === p.id ? (
                                        <div className="space-y-2 flex flex-col items-center">
                                            <input className="border-2 border-black/5 p-2 rounded-lg w-24 text-center text-xs font-black" value={p.price} onChange={(e) => setProducts(products.map(x => x.id === p.id ? {...x, price: e.target.value} : x))} />
                                            <input className="border-2 border-black/5 p-2 rounded-lg w-24 text-center text-[10px]" value={p.inventory} onChange={(e) => setProducts(products.map(x => x.id === p.id ? {...x, inventory: e.target.value} : x))} />
                                        </div>
                                    ) : (
                                        <>
                                            <p className="font-black text-gray-900 text-lg tracking-tighter">{Number(p.price).toLocaleString()} Ks</p>
                                            <p className={`text-[10px] font-black uppercase ${p.inventory < 10 ? 'text-red-500' : 'text-gray-400'}`}>{p.inventory} in stock</p>
                                        </>
                                    )}
                                </td>

                                <td className="p-8">
                                    <div className="flex items-center justify-end gap-3">
                                        {editingId === p.id ? (
                                            <>
                                                <button onClick={() => handleUpdate(p)} className="bg-black text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase">Save</button>
                                                <button onClick={() => setEditingId(null)} className="text-gray-400 font-black text-[10px] uppercase">Cancel</button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => setEditingId(p.id)} className="text-gray-400 font-black text-[10px] uppercase hover:text-black">Edit</button>
                                                <button onClick={() => handleDelete(p.id)} className="text-red-500 font-black text-[10px] uppercase hover:underline">Delete</button>
                                                <input type="file" id={`f-${p.id}`} className="hidden" multiple onChange={(e) => handleImageUpload(p.id, e.target.files)} />
                                                <label htmlFor={`f-${p.id}`} className="bg-gray-900 text-white px-4 py-2 rounded-xl text-[9px] font-black cursor-pointer uppercase">Image</label>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-between items-center px-4 mb-10">
                    <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                        Page {currentPage + 1} of {totalPages || 1}
                    </p>
                    <div className="flex gap-2">
                        <button 
                            type="button"
                            disabled={currentPage === 0}
                            onClick={() => {
                                setCurrentPage(prev => prev - 1);
                                window.scrollTo(0, 0);
                            }}
                            className="bg-white border border-gray-200 px-6 py-3 rounded-xl font-black text-[10px] uppercase disabled:opacity-20 transition-all hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        <button 
                            type="button"
                            disabled={totalPages <= 1 || currentPage >= totalPages - 1}
                            onClick={() => {
                                setCurrentPage(prev => prev + 1);
                                window.scrollTo(0, 0);
                            }}
                            className="bg-black text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase disabled:opacity-20 transition-all active:scale-95"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Inventory;