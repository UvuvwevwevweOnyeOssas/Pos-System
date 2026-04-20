import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

// --- SECURE IMAGE COMPONENT ---
const SecureImage = ({ downloadUrl, alt, className }) => {
    const [imgSrc, setImgSrc] = useState(null);
    useEffect(() => {
        if (!downloadUrl) return;
        const fetchImage = async () => {
            try {
                const cleanPath = downloadUrl.startsWith('/api/v1') ? downloadUrl.replace('/api/v1', '') : downloadUrl;
                const response = await api.get(cleanPath, { responseType: 'blob' });
                const objectUrl = URL.createObjectURL(response.data);
                setImgSrc(objectUrl);
            } catch (err) { console.error("Image load failed:", downloadUrl); }
        };
        fetchImage();
        return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
    }, [downloadUrl]);

    if (!imgSrc) return (
        <div className="h-full w-full bg-gray-100 animate-pulse flex items-center justify-center text-[8px] text-gray-400 font-bold">
            ...
        </div>
    );
    
    return <img src={imgSrc} alt={alt} className={`${className} object-contain`} />;
};

const PosScreen = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false); 
    const [cashReceived, setCashReceived] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);
    
    const productsPerPage = 12; 
    const token = localStorage.getItem('token');

    const isAdmin = () => {
        if (!token) return false;
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            const userRoles = payload.roles || payload.role || payload.authorities || "";
            const rolesString = Array.isArray(userRoles) 
                ? userRoles.join(',').toUpperCase() 
                : String(userRoles).toUpperCase();
            return rolesString.includes("ADMIN");
        } catch (e) {
            return false;
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        toast.success("Logged out successfully");
        navigate('/login');
    };

    const addToCart = useCallback((product) => {
        setCart(prev => {
            const exists = prev.find(item => item.id === product.id);
            if (exists) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            return [...prev, { ...product, quantity: 1 }];
        });
    }, []);

    useEffect(() => {
        let barcodeBuffer = "";
        let lastKeyTime = Date.now();
        const handleKeyDown = (e) => {
            const currentTime = Date.now();
            if (currentTime - lastKeyTime > 60) barcodeBuffer = "";
            lastKeyTime = currentTime;
            if (e.key === 'Enter') {
                if (barcodeBuffer.length > 2) {
                    const scannedProduct = products.find(p => p.barcode === barcodeBuffer);
                    if (scannedProduct) {
                        addToCart(scannedProduct);
                        toast.success(`Scanned: ${scannedProduct.name}`, { icon: '🛡️', duration: 1000 });
                        setSearchTerm(""); 
                    } else {
                        toast.error(`Not found: ${barcodeBuffer}`);
                    }
                    barcodeBuffer = "";
                }
            } else if (e.key.length === 1) {
                barcodeBuffer += e.key;
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [products, addToCart]);

    useEffect(() => { if (!token) navigate('/login'); }, [token, navigate]);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products/all?size=200');
            const allProducts = response.data.data.content || [];
            const sortedProducts = [...allProducts].sort((a, b) => {
                const hasA = !!(a.barcode && a.barcode.trim());
                const hasB = !!(b.barcode && b.barcode.trim());
                if (!hasA && hasB) return -1;
                if (hasA && !hasB) return 1;
                return 0;
            });
            setProducts(sortedProducts);
        } catch (err) { toast.error("Failed to load products"); }
    };

    useEffect(() => { if (token) fetchProducts(); }, [token]);

    useEffect(() => {
        if (cart.length > 0 && !isCartOpen) setIsCartOpen(true);
        if (cart.length === 0) { setIsCartOpen(false); setCashReceived(""); }
    }, [cart.length]);

    const categories = ["All", ...new Set(products.map(p => p.category?.name).filter(Boolean))];
    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.barcode && p.barcode.includes(searchTerm));
        const matchesCategory = selectedCategory === "All" || p.category?.name === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const currentProducts = filteredProducts.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage);
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

    const updateQuantity = (id, delta) => {
        setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
    };

    const calculateTotal = () => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const changeDue = () => {
        const due = (parseFloat(cashReceived) || 0) - calculateTotal();
        return due >= 0 ? due.toLocaleString() : "0";
    };

    const handleFastCash = (amount) => {
        setCashReceived((prev) => ((parseFloat(prev) || 0) + amount).toString());
    };

    const handleCheckout = async () => {
        const total = calculateTotal();
        if (cart.length === 0 || (parseFloat(cashReceived) || 0) < total) {
            toast.error("Insufficient Cash");
            return;
        }
        const loadingToast = toast.loading("Processing...");
        try {
            await api.delete('/carts/clear');
            for (const item of cart) {
                await api.post(`/cartItems/item/add?productId=${item.id}&quantity=${item.quantity}`);
            }
            const response = await api.post('/orders/order');
            if (response.status === 200 || response.status === 201) {
                toast.success(`Sale Complete! Change: ${changeDue()} Ks`, { id: loadingToast });
                setCart([]);
                setCashReceived("");
                fetchProducts();
            }
        } catch (err) { toast.error("Sale failed.", { id: loadingToast }); }
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden text-gray-900 relative">
            
            {!isCartOpen && cart.length > 0 && (
                <button 
                    onClick={() => setIsCartOpen(true)}
                    className="absolute right-8 bottom-8 bg-black text-white px-8 py-4 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl hover:scale-105 transition-all z-50 flex items-center gap-3 border border-gray-800"
                >
                    <span className="bg-white text-black w-5 h-5 rounded-full flex items-center justify-center text-[8px]">
                        {cart.reduce((a, b) => a + b.quantity, 0)}
                    </span>
                    View Cart
                </button>
            )}

            {/* LEFT SIDE: PRODUCTS */}
            <div className={`${isCartOpen ? 'w-2/3' : 'w-full'} p-8 flex flex-col h-full overflow-hidden transition-all duration-500`}>
                <div className="flex-none">
                    <div className="flex justify-between items-center mb-10 bg-white p-4 rounded-[2rem] shadow-sm border border-gray-100">
                        <div className="flex gap-2 px-2 items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">POS ACTIVE</span>
                        </div>
                        <div className="flex gap-3">
                            {isAdmin() && (
                                <button onClick={() => navigate('/admin-dashboard')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Admin</button>
                            )}
                            <button onClick={() => navigate('/inventory')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Inventory</button>
                            <button onClick={() => navigate('/transactions')} className="bg-gray-50 hover:bg-black hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">History</button>
                            <button onClick={handleLogout} className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2 rounded-xl font-black text-[10px] uppercase transition-all">Logout</button>
                        </div>
                    </div>

                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h1 className="text-6xl font-black italic tracking-tighter uppercase leading-none">POS</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.4em] mt-1">Terminal • Ks</p>
                        </div>
                        <div className="relative w-72">
                            <input type="text" placeholder="SCAN OR SEARCH..." className="w-full bg-white border border-gray-100 rounded-2xl py-4 px-6 text-[10px] font-black tracking-widest shadow-sm outline-none transition-all uppercase focus:ring-2 focus:ring-black" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        </div>
                    </div>

                    <div className="flex gap-3 overflow-x-auto pb-4 mb-6 scrollbar-hide">
                        {categories.map(cat => (
                            <button key={cat} onClick={() => {setSelectedCategory(cat); setCurrentPage(1);}} className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest whitespace-nowrap transition-all border ${selectedCategory === cat ? 'bg-black text-white border-black shadow-lg shadow-gray-200' : 'bg-white text-gray-400 border-gray-100'}`}>
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 scrollbar-hide">
                    <div className="grid grid-cols-4 gap-6 content-start pb-8">
                        {currentProducts.map(p => {
                            // Using 'inventory' based on your console log
                            const stockCount = p.inventory ?? 0;
                            const isLowStock = stockCount <= 5;

                            return (
                                <div key={p.id} onClick={() => addToCart(p)} className="bg-white p-5 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all border border-gray-50 cursor-pointer group h-fit relative">
                                    
                                    {/* STOCK BADGE */}
                                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full font-black text-[8px] uppercase tracking-tighter z-10 shadow-sm border ${
                                        isLowStock 
                                        ? 'bg-red-500 text-white border-red-400 animate-pulse' 
                                        : 'bg-gray-50 text-gray-400 border-gray-100'
                                    }`}>
                                        {isLowStock && "LOW • "} Stock: {stockCount}
                                    </div>

                                    <div className="h-32 w-full bg-white rounded-[2rem] mb-4 overflow-hidden flex items-center justify-center border border-gray-100 p-2">
                                        {p.images?.[0]?.downloadUrl ? (
                                            <SecureImage downloadUrl={p.images[0].downloadUrl} alt={p.name} className="h-full w-full group-hover:scale-110 transition-transform duration-700" />
                                        ) : (
                                            <span className="text-4xl font-black text-gray-200 italic">{p.name.charAt(0)}</span>
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <p className={`font-black text-[10px] uppercase tracking-widest truncate mb-1 ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                                            {p.name}
                                        </p>
                                        <div className="flex justify-between items-center">
                                            <p className={`font-black text-xl italic tracking-tighter ${isLowStock ? 'text-red-600' : 'text-blue-600'}`}>
                                                {p.price.toLocaleString()} Ks
                                            </p>
                                            {!p.barcode && <span className="bg-gray-100 text-[8px] font-bold px-2 py-0.5 rounded text-gray-400 uppercase">Manual</span>}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {totalPages > 1 && (
                    <div className="flex-none pt-4">
                        <div className="flex justify-center items-center gap-3 bg-white p-3 rounded-2xl shadow-sm w-fit mx-auto border border-gray-100">
                            <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="px-4 py-2 disabled:opacity-20 font-black text-[10px] tracking-widest uppercase">PREV</button>
                            <button className="w-8 h-8 rounded-xl font-black text-[10px] bg-black text-white">{currentPage}</button>
                            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="px-4 py-2 disabled:opacity-20 font-black text-[10px] tracking-widest uppercase">NEXT</button>
                        </div>
                    </div>
                )}
            </div>

            {/* RIGHT SIDE: CART */}
            {isCartOpen && (
                <div className="w-1/3 bg-white border-l border-gray-100 p-8 flex flex-col shadow-[-20px_0_60px_rgba(0,0,0,0.03)] animate-in slide-in-from-right duration-500 relative">
                    <button onClick={() => setIsCartOpen(false)} className="absolute -left-5 top-1/2 -translate-y-1/2 bg-black text-white w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-xl z-50">✕</button>

                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-2xl font-black text-gray-900 uppercase italic tracking-tighter">Order</h2>
                        <button onClick={() => setCart([])} className="text-[10px] font-black text-red-500 uppercase">Clear</button>
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-4 pr-2 scrollbar-hide border-b border-gray-50 pb-4">
                        {cart.map((item) => (
                            <div key={item.id} className="bg-gray-50 p-4 rounded-[1.5rem] border border-gray-100 relative group flex items-center gap-4">
                                <div className="h-12 w-12 bg-white rounded-xl overflow-hidden flex-none border border-gray-100">
                                    {item.images?.[0]?.downloadUrl ? (
                                        <SecureImage downloadUrl={item.images[0].downloadUrl} alt={item.name} className="h-full w-full" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center font-black text-gray-200 text-xs">{item.name.charAt(0)}</div>
                                    )}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-black text-gray-900 uppercase text-[10px] tracking-widest block truncate pr-4">{item.name}</span>
                                        <button onClick={() => setCart(cart.filter(i => i.id !== item.id))} className="text-gray-300 hover:text-red-500 font-bold text-xs">✕</button>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded-lg border border-gray-100">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 font-black text-gray-300">-</button>
                                            <span className="font-black text-[10px] w-4 text-center">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 font-black text-gray-300">+</button>
                                        </div>
                                        <span className="font-black text-gray-900 text-sm italic">{(item.price * item.quantity).toLocaleString()} Ks</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-6 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                            {[100, 200, 500, 1000, 5000, 10000].map(bill => (
                                <button key={bill} onClick={() => handleFastCash(bill)} className="bg-gray-100 hover:bg-black hover:text-white py-2 rounded-xl font-black text-[10px] transition-all">{bill.toLocaleString()}</button>
                            ))}
                        </div>
                        <button onClick={() => setCashReceived(calculateTotal().toString())} className="w-full bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white py-3 rounded-xl font-black text-[10px] transition-all uppercase tracking-widest">🎯 Exact Amount</button>

                        <div className="bg-blue-50/50 p-4 rounded-[2rem] border border-blue-100">
                            <label className="text-[10px] font-black text-blue-400 uppercase tracking-widest block mb-1">Cash Tendered (Ks)</label>
                            <input type="number" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} placeholder="0" className="bg-transparent text-3xl font-black text-blue-600 focus:outline-none w-full italic" />
                        </div>

                        <div className="flex justify-between items-center px-4">
                            <span className="text-gray-400 font-black uppercase text-[10px] tracking-widest">Total</span>
                            <span className="text-3xl font-black text-gray-900 tracking-tighter italic">{calculateTotal().toLocaleString()} Ks</span>
                        </div>

                        {parseFloat(cashReceived) >= calculateTotal() && calculateTotal() > 0 && (
                            <div className="flex justify-between items-center px-6 py-4 bg-green-500 rounded-[2rem] shadow-xl shadow-green-100">
                                <span className="text-white font-black uppercase text-[10px] tracking-widest">Change Due</span>
                                <span className="text-2xl font-black text-white italic">{changeDue()} Ks</span>
                            </div>
                        )}

                        <button onClick={handleCheckout} disabled={cart.length === 0 || !cashReceived || parseFloat(cashReceived) < calculateTotal()} className="w-full bg-black hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-300 text-white py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] transition-all">Complete Sale</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PosScreen;