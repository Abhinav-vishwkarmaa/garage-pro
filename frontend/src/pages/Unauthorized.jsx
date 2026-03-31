import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center space-y-8 p-10 bg-white rounded-3xl shadow-2xl border border-gray-100">
        <div className="flex justify-center">
          <div className="bg-red-50 p-4 rounded-full text-red-500 animate-pulse">
            <ShieldAlert size={64} />
          </div>
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter mb-4">Access Denied</h1>
          <p className="text-gray-500 font-bold leading-relaxed mb-8">
            You do not have the required permissions to access this high-level terminal. Please contact your administrator or return to base.
          </p>
          <Link 
            to="/" 
            className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-red-200">Ref: ERR_PERMISSION_INSUFFICIENT</p>
      </div>
    </div>
  );
};

export default Unauthorized;
