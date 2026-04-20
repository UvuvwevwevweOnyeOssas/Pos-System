import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Register from './pages/Register';
import Activate from './pages/Activate';
import Login from './pages/Login';
import Inventory from './pages/Inventory';
import PosScreen from './pages/PosScreen';
import AdminDashboard from './pages/AdminDashboard';
import TransactionHistory from './pages/TransactionHistory';


function App() {
    return (
        <Router>
            
                <Routes>
                    <Route path="/register" element={<Register />} />
                    <Route path="/activate" element={<Activate />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
                    <Route path="/pos" element={<PosScreen />} />
                    <Route path="/transactions" element={<TransactionHistory />} />
                    <Route path="/" element={<Register />} />
                </Routes>
           
        </Router>
    );
}

export default App;