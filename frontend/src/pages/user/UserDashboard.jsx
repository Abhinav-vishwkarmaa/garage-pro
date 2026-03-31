import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../services/api';
import { Plus, Clock, MapPin, ChevronRight, Package, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings');
      setBookings(res.data.data);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': 'bg-yellow-50 text-yellow-700 border-yellow-200',
      'ACCEPTED': 'bg-blue-50 text-blue-700 border-blue-200',
      'PICKUP_ASSIGNED': 'bg-indigo-50 text-indigo-700 border-indigo-200',
      'PICKED_UP': 'bg-purple-50 text-purple-700 border-purple-200',
      'IN_SERVICE': 'bg-orange-50 text-orange-700 border-orange-200',
      'COMPLETED': 'bg-green-50 text-green-700 border-green-200',
      'OUT_FOR_DELIVERY': 'bg-cyan-50 text-cyan-700 border-cyan-200',
      'DELIVERED': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'REJECTED': 'bg-red-50 text-red-700 border-red-200'
    };
    return colors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Dashboard</h1>
          <p className="text-gray-500 font-medium">Track your vehicle services and manage bookings</p>
        </div>
        <Link 
          to="/"
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all font-bold shadow-lg shadow-indigo-100"
        >
          <Plus size={20} />
          Book New Service
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Statistics or Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Service Status</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-2xl border border-indigo-100">
                <span className="text-sm font-bold text-indigo-700">Active Bookings</span>
                <span className="text-xl font-black text-indigo-700">
                  {bookings.filter(b => !['DELIVERED', 'REJECTED'].includes(b.status)).length}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                <span className="text-sm font-bold text-emerald-700">Completed</span>
                <span className="text-xl font-black text-emerald-700">
                  {bookings.filter(b => b.status === 'DELIVERED').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Recent Bookings</h3>
              <Clock size={18} className="text-gray-400" />
            </div>
            
            <div className="divide-y divide-gray-50">
              {loading ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="p-6 animate-pulse flex gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-100 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                    </div>
                  </div>
                ))
              ) : bookings.length > 0 ? (
                bookings.map((booking) => (
                  <div key={booking._id} className="p-6 hover:bg-gray-50 transition-colors cursor-pointer group" onClick={() => navigate(`/bookings/${booking._id}`)}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                          <Package size={24} />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                            {booking.serviceId?.name || 'Service Deleted'}
                          </p>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1 mt-1">
                            <span className="text-indigo-400">{booking.garageId?.name}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${getStatusColor(booking.status)}`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                        <p className="text-xs font-bold text-gray-400 flex items-center gap-1">
                          <Calendar size={12} />
                          {new Date(booking.scheduledDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <Package size={48} className="mx-auto text-gray-200 mb-4" />
                  <p className="text-gray-500 font-bold italic">No bookings found. Start by booking a service!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
