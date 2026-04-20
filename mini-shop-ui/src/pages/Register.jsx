import React, { useState } from 'react';
import api from '../api/axiosConfig'; // This connects to your Port 8088
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const Register = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: ''
    });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            // This sends the data to your Java RegistrationRequest
            await api.post('/auth/register', formData);
            toast.success("Account created! Check your email for the code.");

            // After success, go to the activation screen
            navigate('/activate');
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Registration failed. Try again.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-blue-600">Mini Shop POS</h2>
                    <p className="text-gray-500 mt-2">Create a cashier or admin account</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-600 uppercase">First Name</label>
                            <input type="text" required placeholder="John"
                                   className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                   onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-600 uppercase">Last Name</label>
                            <input type="text" required placeholder="Doe"
                                   className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                   onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-600 uppercase">Email Address</label>
                        <input type="email" required placeholder="name@shop.com"
                               className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                               onChange={(e) => setFormData({...formData, email: e.target.value})} />
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-600 uppercase">Password</label>
                        <input type="password" required placeholder="••••••••"
                               className="w-full mt-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                               onChange={(e) => setFormData({...formData, password: e.target.value})} />
                    </div>

                    <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95">
                        Register Account
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Already have an account? <Link to="/login" className="text-blue-600 font-bold hover:underline">Log in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;