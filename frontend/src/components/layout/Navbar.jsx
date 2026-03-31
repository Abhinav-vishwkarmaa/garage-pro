import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Wrench, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleRoutes = {
    USER: '/dashboard',
    GARAGE_OWNER: '/owner/dashboard',
    DELIVERY_STAFF: '/staff/dashboard',
    ADMIN: '/admin/dashboard'
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
              <Wrench size={24} />
              <span>GaragePro</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {user?.role === 'USER' && (
              <Link to="/" className="text-gray-600 hover:text-indigo-600 font-bold uppercase tracking-widest text-[10px]">
                Find Garages
              </Link>
            )}
            
            {user && (
              <Link to={user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'GARAGE_OWNER' ? '/owner/dashboard' : user.role === 'DELIVERY_STAFF' ? '/staff/dashboard' : '/dashboard'} className="text-gray-600 hover:text-indigo-600 font-bold uppercase tracking-widest text-[10px]">
                Dashboard
              </Link>
            )}
            {user ? (
              <>
                <div className="flex items-center gap-4 pl-4 border-l">
                  <div className="flex items-center gap-2 text-gray-700">
                    <User size={18} />
                    <span className="text-sm font-medium">{user.name}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium font-medium px-4 py-2">Login</Link>
                <Link to="/signup" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-all font-medium shadow-sm">Sign Up</Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-indigo-600"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t p-4 space-y-4">
          <Link to="/" className="block text-gray-600 hover:text-indigo-600 font-medium py-2">Find Garages</Link>
          {user ? (
            <>
              <Link to={roleRoutes[user.role]} className="block text-gray-600 hover:text-indigo-600 font-medium py-2">Dashboard</Link>
              <div className="border-t pt-4">
                <div className="flex items-center gap-2 text-gray-700 mb-4">
                  <User size={18} />
                  <span className="font-medium">{user.name}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-3 pt-2">
              <Link to="/login" className="w-full text-center py-2 bg-gray-50 rounded-lg">Login</Link>
              <Link to="/signup" className="w-full text-center py-2 bg-indigo-600 text-white rounded-lg">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
