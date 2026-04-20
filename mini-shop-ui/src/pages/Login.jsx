import React, { useState } from 'react';
import api from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getRolesFromToken } from '../utils/auth';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Your backend login returns { token: "..." } directly
            const response = await api.post('/auth/authenticate', { email, password });

            console.log("Login Success:", response.data);
            const token = response.data.token;

            localStorage.setItem('token', token);
            const roles = getRolesFromToken();

            if (roles.includes("ROLE_ADMIN")) {
                toast.success("Welcome, Admin");
                navigate('/admin-dashboard');
            } else {
                toast.success("Welcome, Cashier");
                navigate('/pos');
            }
        } catch (err) {
            console.error("Login Error:", err);
            toast.error("Invalid email or password");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md">
                <h2 className="text-3xl font-black text-center text-blue-600 mb-8">SHOP LOGIN</h2>
                <form onSubmit={handleLogin} className="space-y-5">
                    <input
                        type="email"
                        placeholder="Email Address"
                        className="w-full p-4 border-2 rounded-2xl focus:border-blue-500 outline-none"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full p-4 border-2 rounded-2xl focus:border-blue-500 outline-none"
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all">
                        Sign In
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;