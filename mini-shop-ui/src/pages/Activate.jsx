import React, { useState } from 'react';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Activate = () => {
    const [code, setCode] = useState('');
    const navigate = useNavigate();

    const handleActivate = async (e) => {
        e.preventDefault();
        try {
            // This calls your Java endpoint: @GetMapping("/activate-account")
            await api.get(`/auth/activate-account?token=${code}`);
            toast.success("Account activated! You can now login.");
            navigate('/login'); // We will build Login next
        } catch (err) {
            toast.error(err.response?.data?.message || "Invalid code");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Verify Account</h2>
                <p className="text-gray-500 mb-6 text-sm">Enter the 6-digit code from your email.</p>
                <form onSubmit={handleActivate} className="space-y-4">
                    <input
                        type="text"
                        placeholder="000000"
                        className="w-full p-4 border-2 rounded-xl text-center text-2xl tracking-widest focus:border-blue-500 outline-none"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        required
                    />
                    <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">
                        Activate
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Activate;