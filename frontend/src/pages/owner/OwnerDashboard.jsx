import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
  Building2, 
  BarChart3, 
  Users, 
  Calendar, 
  Wallet, 
  ChevronRight, 
  Plus, 
  MapPin, 
  Phone, 
  Package, 
  Check, 
  X, 
  Clock,
  ArrowUpRight,
  Search,
  Settings,
  MoreVertical,
  Activity,
  ArrowLeft,
  Wrench
} from 'lucide-react';
import toast from 'react-hot-toast';

const OwnerDashboard = () => {
  const [garages, setGarages] = useState([]);
  const [selectedGarage, setSelectedGarage] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({ totalBookings: 0, totalRevenue: 0, activeUnits: 0, pendingRequests: 0 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('overview'); // overview, garage-detail
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    fetchOwnerGarages();
  }, []);

  const fetchOwnerGarages = async () => {
    try {
      const res = await API.get('/garages/my-garages');
      setGarages(res.data.data);
      calculateGlobalStats(res.data.data);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load command center data');
      setLoading(false);
    }
  };

  const calculateGlobalStats = async (ownerGarages) => {
    try {
      const res = await API.get('/bookings');
      const allBookings = res.data.data;
      
      const totalRev = allBookings.reduce((acc, b) => acc + (b.serviceId?.price || 0), 0);
      const pendingCount = allBookings.filter(b => b.status === 'PENDING').length;
      
      setStats({
        totalBookings: allBookings.length,
        totalRevenue: totalRev,
        activeUnits: ownerGarages.length,
        pendingRequests: pendingCount
      });
    } catch (err) {
      console.error('Stats calculation error:', err);
    }
  };

  const handleSelectGarage = async (garage) => {
    setLoading(true);
    setSelectedGarage(garage);
    try {
      const [bookingsRes, servicesRes] = await Promise.all([
        API.get(`/bookings?garageId=${garage._id}`).catch(() => ({ data: { data: [] } })),
        API.get(`/services?garageId=${garage._id}`).catch(() => ({ data: { data: [] } })),
      ]);
      setBookings(bookingsRes.data.data);
      setServices(servicesRes.data.data);
      setView('garage-detail');
      setLoading(false);
    } catch (err) {
      toast.error('Failed to aggregate unit data');
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await API.patch(`/bookings/${id}`, { status });
      toast.success(`Protocol ${status} executed.`);
      if (selectedGarage) handleSelectGarage(selectedGarage);
      else fetchOwnerGarages();
    } catch (err) {
      toast.error('Protocol failure');
    }
  };

  if (loading && view === 'overview') return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Syncing Network...</p>
    </div>
  );

  const StatCard = ({ icon: Icon, label, value, subtext, color }) => (
    <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10 text-${color}-600 group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className="text-gray-300 group-hover:text-indigo-400 transition-colors">
          <ArrowUpRight size={20} />
        </div>
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">{label}</p>
      <h3 className="text-3xl font-black text-gray-900 tracking-tighter">{value}</h3>
      <p className="text-[10px] font-bold text-gray-400 mt-2 italic">{subtext}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Sidebar-lite Navigation (Top) */}
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-8">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter italic leading-none mb-1">
              {view === 'overview' ? 'Executive Dashboard' : selectedGarage.name}
            </h1>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">
              {view === 'overview' ? 'System Overview & Multi-Unit Control' : 'Fleet Unit Strategic Operation'}
            </p>
          </div>
          <div className="flex gap-4">
            {view === 'garage-detail' && (
              <button 
                onClick={() => setView('overview')}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl border-2 border-gray-100 font-black text-[10px] uppercase tracking-widest hover:border-indigo-600 transition-all"
              >
                <ArrowLeft size={16} /> Back to HQ
              </button>
            )}
            <button className="p-3 rounded-2xl border-2 border-gray-100 text-gray-400 hover:border-indigo-600 hover:text-indigo-600 transition-all">
              <Settings size={20} />
            </button>
          </div>
        </div>

        {view === 'overview' ? (
          <div className="space-y-12">
            {/* 1. Statistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard icon={Package} label="Total Bookings" value={stats.totalBookings} subtext="+12% from last week" color="indigo" />
              <StatCard icon={Wallet} label="Total Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} subtext="Aggregated across units" color="emerald" />
              <StatCard icon={Building2} label="Active Units" value={stats.activeUnits} subtext="Global fleet size" color="blue" />
              <StatCard icon={Clock} label="Pending Req." value={stats.pendingRequests} subtext="Action required immediately" color="amber" />
            </div>

            {/* 2. Fleet Unit Grid */}
            <div>
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-black uppercase tracking-tight italic">Global Fleet Hubs</h2>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input placeholder="Search Units..." className="pl-12 pr-6 py-3 bg-gray-50 rounded-2xl border-2 border-gray-50 focus:border-indigo-600 outline-none font-bold text-sm" />
                  </div>
                  <button className="flex items-center gap-2 bg-gray-900 text-white px-6 py-4 rounded-3xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl shadow-gray-200">
                    <Plus size={16} /> Initialize New Unit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {garages.map(garage => (
                  <div 
                    key={garage._id} 
                    onClick={() => handleSelectGarage(garage)}
                    className="group bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all cursor-pointer relative overflow-hidden"
                  >
                    <div className="absolute right-0 top-0 w-24 h-24 bg-gray-50 rounded-bl-[100px] z-0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-8">
                        <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <Building2 size={24} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full">Operational</span>
                      </div>
                      <h3 className="text-xl font-black uppercase tracking-tight mb-2 group-hover:text-indigo-600 transition-colors uppercase italic">{garage.name}</h3>
                      <div className="space-y-4 mb-8">
                        <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                          <MapPin size={14} /> {garage.location?.address}
                        </div>
                        <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-widest">
                          <Phone size={14} /> {garage.contactNumber}
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-6 border-t border-gray-50">
                        <div className="flex gap-4">
                           <div className="text-center">
                             <p className="text-xs font-black text-gray-900 leading-none">12</p>
                             <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Bookings</p>
                           </div>
                           <div className="text-center">
                             <p className="text-xs font-black text-gray-900 leading-none">3</p>
                             <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Staff</p>
                           </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <ChevronRight size={20} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Garage Detail View */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Management */}
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[40px] border border-gray-100 shadow-xl overflow-hidden">
                  <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-black uppercase tracking-tighter italic">Mission Pipeline</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-4 py-2 rounded-2xl italic border border-indigo-100 animate-pulse">
                        Live Tracking Active
                      </span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-[9px] font-black uppercase tracking-[0.4em] text-gray-400 bg-gray-50/30">
                          <th className="px-8 py-5 text-left">Reference / Unit</th>
                          <th className="px-8 py-5 text-left">Client Data</th>
                          <th className="px-8 py-5 text-left">Status Protocol</th>
                          <th className="px-8 py-5 text-right">Operations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {bookings.map(booking => (
                          <tr key={booking._id} className="hover:bg-gray-50/50 transition-all group">
                            <td className="px-8 py-8">
                              <p className="font-black text-gray-900 uppercase tracking-tighter text-sm italic mb-1">{booking.serviceId?.name}</p>
                              <p className="text-[9px] font-bold text-gray-300 tracking-widest uppercase">TXN: {booking._id.slice(-8)}</p>
                            </td>
                            <td className="px-8 py-8">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-black text-indigo-600">
                                  {booking.userId?.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-xs font-black text-gray-700 tracking-tight">{booking.userId?.name}</p>
                                  <p className="text-[9px] font-bold text-gray-400 italic">Portland, OR</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-8">
                              <span className={`px-4 py-1.5 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                                booking.status === 'PENDING' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                booking.status === 'ACCEPTED' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                'bg-emerald-50 text-emerald-600 border-emerald-100'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-8 py-8 text-right">
                              <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => setSelectedBooking(booking)}
                                  className="p-3 bg-gray-900 text-white rounded-2xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                                >
                                  <Activity size={18} />
                                </button>
                                {booking.status === 'PENDING' && (
                                  <>
                                    <button onClick={() => handleUpdateStatus(booking._id, 'ACCEPTED')} className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg hover:scale-110 transition-all"><Check size={18} /></button>
                                    <button onClick={() => handleUpdateStatus(booking._id, 'REJECTED')} className="p-3 bg-red-500 text-white rounded-2xl shadow-lg hover:scale-110 transition-all"><X size={18} /></button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Fleet Unit Info & Services */}
              <div className="space-y-8">
                {/* Unit Card */}
                <div className="bg-gray-900 rounded-[40px] p-10 text-white relative overflow-hidden shadow-2xl">
                   <div className="absolute right-[-30px] bottom-[-30px] opacity-10"><Wrench size={120} /></div>
                   <div className="relative z-10">
                     <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-6">Unit Intelligence</p>
                     <h3 className="text-2xl font-black uppercase tracking-tight italic mb-8 italic italic">Operational Summary</h3>
                     <div className="space-y-6 mb-10">
                       <div className="flex justify-between items-center pb-4 border-b border-white/5">
                         <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Active Services</span>
                         <span className="font-black text-lg">{services.length}</span>
                       </div>
                       <div className="flex justify-between items-center pb-4 border-b border-white/5">
                         <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Staff Deployment</span>
                         <span className="font-black text-lg">04</span>
                       </div>
                       <div className="flex justify-between items-center">
                         <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Cycle Velocity</span>
                         <span className="font-black text-lg text-indigo-400">92%</span>
                       </div>
                     </div>
                     <button className="w-full py-5 bg-white text-gray-900 rounded-[28px] font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 hover:bg-indigo-400 hover:text-white transition-all">
                       <Plus size={18} /> Deploy New service
                     </button>
                   </div>
                </div>

                {/* Service Inventory Mini-list */}
                <div className="bg-white rounded-[40px] border border-gray-100 p-10 shadow-xl">
                  <div className="flex justify-between items-center mb-8">
                     <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 italic">Inventory Protocols</h4>
                     <Settings size={16} className="text-gray-300" />
                  </div>
                  <div className="space-y-4">
                    {services.map(service => (
                      <div key={service._id} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-indigo-100 transition-all cursor-pointer group">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-tight text-gray-900 group-hover:text-indigo-600 transition-colors uppercase leading-none mb-1 whitespace-nowrap overflow-hidden text-ellipsis max-w-[120px]">{service.name}</p>
                          <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">${service.price}</p>
                        </div>
                        <MoreVertical size={14} className="text-gray-300" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Booking Detail Modal/Drawer */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl h-full bg-white rounded-[44px] shadow-3xl overflow-hidden animate-in slide-in-from-right duration-500 shadow-2xl shadow-indigo-100 border border-gray-100">
            <div className="h-full flex flex-col">
              <div className="p-12 pb-8 flex justify-between items-start">
                <div>
                   <span className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest italic mb-6 inline-block">Transmission Analysis</span>
                   <h2 className="text-4xl font-black uppercase tracking-tighter italic leading-none">{selectedBooking.serviceId?.name}</h2>
                </div>
                <button onClick={() => setSelectedBooking(null)} className="p-3 bg-gray-50 text-gray-400 rounded-full hover:bg-red-50 hover:text-red-500 transition-all"><X size={24} /></button>
              </div>

              <div className="flex-grow p-12 pt-0 space-y-12 overflow-y-auto custom-scrollbar">
                <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-100 relative overflow-hidden">
                  <div className="absolute right-[-10px] top-[-10px] opacity-5"><Users size={120} /></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-6">Subject Data</p>
                  <div className="grid grid-cols-2 gap-8 relative z-10">
                    <div>
                      <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Identity</p>
                      <p className="font-black text-gray-900 tracking-tight italic uppercase">{selectedBooking.userId?.name}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Affiliation</p>
                      <p className="font-black text-gray-900 tracking-tight italic uppercase">Private Client</p>
                    </div>
                    <div className="col-span-2">
                       <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">Deployment Zone</p>
                       <p className="font-black text-gray-900 tracking-tight italic uppercase">{selectedBooking.pickupAddress?.address}, {selectedBooking.pickupAddress?.city}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Mission Parameters</p>
                   <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                         <div className="flex items-center gap-3">
                           <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Package size={20} /></div>
                           <span className="text-xs font-black uppercase tracking-widest">Hardware Resource</span>
                         </div>
                         <span className="font-black italic">GEN-III ENGINE OIL</span>
                      </div>
                      <div className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-3xl shadow-sm">
                         <div className="flex items-center gap-3">
                           <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Calendar size={20} /></div>
                           <span className="text-xs font-black uppercase tracking-widest">Scheduled Window</span>
                         </div>
                         <span className="font-black italic">{new Date(selectedBooking.scheduledDate).toLocaleDateString()}</span>
                      </div>
                   </div>
                </div>
              </div>

              <div className="p-12 bg-gray-50/50 border-t border-gray-100 flex gap-4">
                {selectedBooking.status === 'PENDING' && (
                  <>
                    <button onClick={() => { handleUpdateStatus(selectedBooking._id, 'ACCEPTED'); setSelectedBooking(null); }} className="flex-grow bg-indigo-600 text-white py-6 rounded-[28px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all flex items-center justify-center gap-3">
                       <Check size={24} /> Accept Initiative
                    </button>
                    <button onClick={() => { handleUpdateStatus(selectedBooking._id, 'REJECTED'); setSelectedBooking(null); }} className="bg-red-500 text-white px-8 py-6 rounded-[28px] font-black uppercase tracking-widest shadow-xl shadow-red-100 hover:scale-105 transition-all">
                       Abort
                    </button>
                  </>
                )}
                {selectedBooking.status !== 'PENDING' && (
                   <div className="w-full flex items-center justify-center p-6 bg-indigo-50 text-indigo-600 rounded-[28px] font-black uppercase tracking-widest text-[10px] border-2 border-indigo-200 italic shadow-lg">
                      Protocol Logged: {selectedBooking.status}
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
