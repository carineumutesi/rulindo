// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-100 text-slate-800 font-sans">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

function Navigation() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="bg-emerald-700 text-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/dashboard" className="flex items-center space-x-3 group">
          <span className="text-2xl font-black bg-white text-emerald-700 px-3 py-1 rounded-lg">R</span>
          <span className="text-xl font-bold tracking-wide">Rulindo District Portal</span>
        </Link>
        <div className="flex items-center space-x-6">
          {token ? (
            <>
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-semibold text-emerald-100">Welcome, {username}</span>
                <span className="text-xs uppercase bg-emerald-800 text-emerald-200 px-2 py-0.5 rounded font-mono font-bold self-end">{role}</span>
              </div>
              <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 px-4 py-2 text-sm font-bold rounded-lg shadow transition">
                Logout
              </button>
            </>
          ) : (
            <div className="space-x-4">
              <Link to="/login" className="hover:text-emerald-200 font-semibold">Login</Link>
              <Link to="/register" className="bg-white text-emerald-700 font-bold px-4 py-2 rounded-lg shadow hover:bg-emerald-50">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/login`, formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role', response.data.role);
      localStorage.setItem('username', response.data.username);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
      <h2 className="text-3xl font-black text-center text-slate-800 mb-2">Sign In</h2>
      <p className="text-center text-slate-500 text-sm mb-8">Access Rulindo Regional Management System</p>
      {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-medium rounded-r-lg">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Username</label>
          <input type="text" required className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="Enter username" onChange={e => setFormData({ ...formData, username: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Password</label>
          <input type="password" required className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="••••••••" onChange={e => setFormData({ ...formData, password: e.target.value })} />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition">
          {loading ? 'Authenticating...' : 'Login'}
        </button>
      </form>
    </div>
  );
}

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await axios.post(`${API_URL}/auth/register`, formData);
      setSuccess('Account created! Redirecting...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
      <h2 className="text-3xl font-black text-center text-slate-800 mb-2">Register</h2>
      {error && <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-medium rounded-r-lg">{error}</div>}
      {success && <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 text-sm font-medium rounded-r-lg">{success}</div>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Username</label>
          <input type="text" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" placeholder="Username" onChange={e => setFormData({ ...formData, username: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Password</label>
          <input type="password" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" placeholder="••••••••" onChange={e => setFormData({ ...formData, password: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Role</label>
          <select className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
            <option value="viewer">Viewer</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition">Register</button>
      </form>
    </div>
  );
}

function Dashboard() {
  const [sectors, setSectors] = useState([]);
  const [error, setError] = useState('');
  const [newSector, setNewSector] = useState({ name: '', population: '', area_sqkm: '', leader_name: '', leader_image_url: '', image_url: '', description: '' });
  
  const userRole = localStorage.getItem('role') || 'viewer';
  const isAuthorizedToEdit = userRole === 'admin' || userRole === 'manager';
  const isAuthorizedToDelete = userRole === 'admin';

  useEffect(() => { fetchSectors(); }, []);

  const fetchSectors = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/sectors`, { headers: { Authorization: `Bearer ${token}` } });
      setSectors(response.data);
    } catch (err) {
      setError('Could not download sector profiles.');
    }
  };

  const handleCreateSector = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/sectors`, newSector, { headers: { Authorization: `Bearer ${token}` } });
      setNewSector({ name: '', population: '', area_sqkm: '', leader_name: '', leader_image_url: '', image_url: '', description: '' });
      fetchSectors();
    } catch (err) {
      setError('Error saving sector.');
    }
  };

  const handleDeleteSector = async (id) => {
    if (!window.confirm('Delete this sector?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/sectors/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchSectors();
    } catch (err) {
      setError('Error deleting sector.');
    }
  };

  return (
    <div className="space-y-10">
      <div className="bg-gradient-to-r from-emerald-800 to-teal-700 text-white rounded-3xl p-8 md:p-12 shadow-xl">
        <h1 className="text-4xl md:text-5xl font-black mb-4">Rulindo Leadership & Sector Portal</h1>
        <p className="text-emerald-100 text-lg">Track populations, square area, and executive leadership profiles across 17 sectors.</p>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-700 font-medium rounded-xl border-l-4 border-red-500">{error}</div>}

      {/* Form y'ubuyobozi bwo kwinjiza ibintu */}
      {isAuthorizedToEdit && (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-md border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center"><span className="w-2.5 h-6 bg-emerald-600 rounded-full mr-2"></span>Add New Sector & Leader</h3>
          <form onSubmit={handleCreateSector} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <input type="text" placeholder="Sector Name" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.name} onChange={e => setNewSector({...newSector, name: e.target.value})} />
            <input type="number" placeholder="Population" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.population} onChange={e => setNewSector({...newSector, population: e.target.value})} />
            <input type="number" step="0.01" placeholder="Area (km²)" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.area_sqkm} onChange={e => setNewSector({...newSector, area_sqkm: e.target.value})} />
            <input type="text" placeholder="Leader (Gitifu) Full Name" required className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.leader_name} onChange={e => setNewSector({...newSector, leader_name: e.target.value})} />
            <input type="url" placeholder="Leader Image URL" className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.leader_image_url} onChange={e => setNewSector({...newSector, leader_image_url: e.target.value})} />
            <input type="url" placeholder="Sector Landscape Image URL" className="w-full px-4 py-3 border border-slate-200 rounded-xl" value={newSector.image_url} onChange={e => setNewSector({...newSector, image_url: e.target.value})} />
            <input type="text" placeholder="Sector Description" required className="w-full px-4 py-3 border border-slate-200 rounded-xl md:col-span-2 lg:col-span-3" value={newSector.description} onChange={e => setNewSector({...newSector, description: e.target.value})} />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end">
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-3 rounded-xl shadow-md">Save Data</button>
            </div>
          </form>
        </div>
      )}

      {/* Grid view y'Imirenge */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center"><span className="w-2.5 h-6 bg-emerald-600 rounded-full mr-2"></span>Sectors Database ({sectors.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((sector) => (
            <div key={sector.id} className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-slate-100 flex flex-col justify-between group transition">
              
              {/* Igice cy'Ifoto y'Umurenge */}
              <div className="h-44 overflow-hidden relative bg-slate-200">
                <img 
                  src={sector.image_url || "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600"} 
                  alt={sector.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-3 left-3 bg-emerald-700 text-white shadow px-2.5 py-1 rounded-lg text-xs font-bold">
                  Rulindo Sector
                </div>
              </div>
              
              {/* Amakuru y'Umurenge */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 mb-1">{sector.name}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed font-medium mb-4 line-clamp-2">{sector.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-lg">🧑‍🤝‍🧑 Pop: {Number(sector.population).toLocaleString()}</span>
                    <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-lg">📐 Area: {sector.area_sqkm} km²</span>
                  </div>
                </div>

                {/* Idirishya rishya ry'Ubuyobozi (Leader Section) */}
                <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center space-x-3">
                  <img 
                    src={sector.leader_image_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"} 
                    alt={sector.leader_name} 
                    className="w-12 h-12 rounded-full object-cover border-2 border-emerald-600 shadow-sm"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150" }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Executive Secretary</p>
                    <p className="text-sm font-bold text-slate-800 truncate">{sector.leader_name || 'Not Assigned'}</p>
                  </div>
                </div>

                {isAuthorizedToDelete && (
                  <button onClick={() => handleDeleteSector(sector.id)} className="w-full mt-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2 rounded-xl text-xs uppercase transition">
                    Delete Sector
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
}