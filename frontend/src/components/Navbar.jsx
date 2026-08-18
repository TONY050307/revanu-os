import React from 'react';
import { Layers, Building, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Navbar({ business, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    api.setCurrentBusiness(null);
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
        <div className="bg-gradient-to-tr from-violet-600 to-pink-500 p-2.5 rounded-xl shadow-lg shadow-violet-500/20">
          <Layers className="h-6 w-6 text-white" />
        </div>
        <span className="font-extrabold text-xl tracking-tight text-white flex items-center">
          Revenue<span className="text-violet-400 font-semibold ml-1">OS</span>
        </span>
      </div>

      {business && (
        <div className="flex items-center space-x-6">
          <div className="hidden sm:flex items-center space-x-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-sm text-gray-300">
            <Building className="h-4 w-4 text-violet-400" />
            <span className="font-medium max-w-[150px] truncate">{business.name}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 hover:border-red-500/30 text-red-200 text-sm font-semibold transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
}
