import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Truck, MapPin, Package, Phone, CheckCircle2, Navigation, ArrowRight, User, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const StaffDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStaffAssignments();
  }, []);

  const fetchStaffAssignments = async () => {
    try {
      const res = await API.get('/bookings');
      // Filter is usually handled by backend based on assignedStaff, but we fetch all for demo
      setBookings(res.data.data.filter(b => b.assignedStaff && b.status !== 'DELIVERED'));
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load assignments');
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, currentStatus) => {
    let nextStatus = '';
    switch (currentStatus) {
      case 'PICKUP_ASSIGNED': nextStatus = 'PICKED_UP'; break;
      case 'PICKED_UP': nextStatus = 'IN_SERVICE'; break; // Handled by shop usually, but for demo
      case 'COMPLETED': nextStatus = 'OUT_FOR_DELIVERY'; break;
      case 'OUT_FOR_DELIVERY': nextStatus = 'DELIVERED'; break;
      default: return;
    }

    try {
      await API.patch(`/bookings/${id}`, { status: nextStatus });
      toast.success(`Success! Status: ${nextStatus.replace('_', ' ')}`);
      fetchStaffAssignments();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center animate-pulse text-indigo-600 font-bold uppercase tracking-widest text-xl">Loading Logistics...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">Delivery Operations</h1>
          <p className="text-gray-500 font-bold tracking-tight">Active Route Status: <span className="text-amber-500 uppercase tracking-widest px-2 py-0.5 bg-amber-50 rounded text-[10px] ml-1">Live</span></p>
        </div>
        <div className="flex bg-white p-4 rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Truck size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Efficiency Rating</p>
            <p className="text-xl font-black text-gray-900 tracking-tighter uppercase">98.5%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {bookings.length > 0 ? (
          bookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden group hover:border-indigo-400 transition-all flex flex-col md:flex-row">
              <div className="p-8 flex-1 border-b md:border-b-0 md:border-r border-gray-50">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                      Phase: {booking.status.replace('_', ' ')}
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest italic decoration-indigo-200 underline underline-offset-4">ID: #{booking._id.slice(-6)}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <User size={14} className="text-indigo-600" /> Customer
                    </h3>
                    <div className="space-y-1">
                      <p className="text-lg font-black text-gray-900 tracking-tight uppercase leading-tight font-sans">{booking.userId?.name}</p>
                      <p className="text-xs font-bold text-gray-500 tracking-tight flex items-center gap-1">
                         <Phone size={12} className="text-emerald-400" /> +1 (555) 982-2039
                      </p>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                       <MapPin size={14} className="text-indigo-600" /> Pickup Route
                    </h3>
                    <p className="text-sm font-bold text-gray-700 leading-relaxed uppercase tracking-tight italic bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      {booking.pickupAddress?.street}, {booking.pickupAddress?.city}, {booking.pickupAddress?.state} {booking.pickupAddress?.zipCode}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest italic hover:underline decoration-2 underline-offset-4 group/nav">
                    <Navigation size={14} className="transition-transform group-hover/nav:-translate-y-0.5 group-hover/nav:translate-x-0.5" /> Start Navigation
                  </button>
                </div>
              </div>

              <div className="bg-gray-50/50 p-8 flex flex-col justify-center items-center gap-6 min-w-[280px]">
                <div className="text-center">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Scheduled Date</p>
                  <p className="text-xl font-black text-gray-900 tracking-tighter flex items-center gap-2 justify-center">
                    <Calendar size={20} className="text-indigo-600" /> {new Date(booking.scheduledDate).toLocaleDateString()}
                  </p>
                </div>
                
                <button 
                  onClick={() => handleUpdateStatus(booking._id, booking.status)}
                  disabled={['IN_SERVICE', 'COMPLETED'].includes(booking.status)}
                  className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 ${
                    ['IN_SERVICE', 'COMPLETED'].includes(booking.status)
                    ? 'bg-gray-200 text-gray-400 opacity-50 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
                  }`}
                >
                  <CheckCircle2 size={20} />
                  Update Status
                </button>
                <p className="text-[10px] text-gray-400 font-bold italic text-center leading-relaxed">
                  {booking.status === 'IN_SERVICE' ? '* Workshop is currently servicing the vehicle.' : '* Confirm visual inspection before updating status.'}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl">
            <Truck size={64} className="mx-auto text-gray-200 mb-6" />
            <p className="text-gray-400 font-bold italic text-xl uppercase tracking-widest underline decoration-indigo-200 underline-offset-[12px]">The dispatch board is clear. Stand by for new orders.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffDashboard;
