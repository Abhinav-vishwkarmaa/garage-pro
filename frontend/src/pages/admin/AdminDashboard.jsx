import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Activity, 
  Check, 
  X, 
  Search, 
  Filter, 
  MoreVertical, 
  ArrowUpRight, 
  AlertCircle,
  Clock,
  Layers,
  Settings,
  ChevronRight,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [pendingGarages, setPendingGarages] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalGarages: 0, totalRevenue: 0, activeStaff: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('approvals');
  const [selectedEntity, setSelectedEntity] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [pendingRes, statsRes] = await Promise.all([
        API.get('/garages/pending'),
        API.get('/auth/me') // Assuming we get some stats here or mock
      ]);
      
      setPendingGarages(pendingRes.data.data);
      // Mock stats for the look and feel
      setStats({
        totalUsers: 142,
        totalGarages: 100,
        totalRevenue: 48290,
        activeStaff: 34
      });
      setLoading(false);
    } catch (err) {
      toast.error('System data aggregation failed');
      setLoading(false);
    }
  };

  const handleApprove = async (id, status) => {
    try {
      await API.patch(`/garages/${id}/approve`, { status });
      toast.success(`Garage protocol ${status} verified.`);
      fetchAdminData();
    } catch (err) {
      toast.error('Verification failed');
    }
  };

  const StatPanel = ({ icon: Icon, label, value, trend, color }) => (
    <div className="bg-white p-10 rounded-[44px] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group">
      <div className="flex justify-between items-start mb-8">
        <div className={`p-4 rounded-3xl ${color} bg-opacity-10 text-${color}-600`}>
          <Icon size={24} />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-black text-emerald-500 uppercase tracking-widest italic">
          <ArrowUpRight size={14} /> {trend} %
        </div>
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-2 italic">Global {label}</p>
      <h3 className="text-4xl font-black text-gray-900 tracking-tighter italic">{value}</h3>
    </div>
  );

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Syncing Network Nodes...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 font-sans text-gray-900">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8 border-b border-gray-100 pb-12">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <ShieldCheck className="text-indigo-600" size={32} />
             <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase italic leading-none">Global Control</h1>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] italic pl-11">System Governance & Verification Terminal</p>
        </div>
        
        <div className="flex bg-gray-100 p-1.5 rounded-[30px] shadow-inner border border-gray-200">
          <button 
            onClick={() => setActiveTab('approvals')}
            className={`px-10 py-4 rounded-[26px] font-black text-[10px] uppercase tracking-[0.2em] transition-all italic ${
              activeTab === 'approvals' ? 'bg-indigo-600 text-white shadow-xl' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Verification Queue
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`px-10 py-4 rounded-[26px] font-black text-[10px] uppercase tracking-[0.2em] transition-all italic ${
              activeTab === 'users' ? 'bg-indigo-600 text-white shadow-xl' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Entity Matrix
          </button>
        </div>
      </div>

      {/* Analytics Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
        <StatPanel icon={Users} label="Accounts" value={stats.totalUsers} trend="14" color="blue" />
        <StatPanel icon={Building2} label="Units" value={stats.totalGarages} trend="8" color="indigo" />
        <StatPanel icon={Activity} label="Revenue" value={`$${stats.totalRevenue.toLocaleString()}`} trend="22" color="emerald" />
        <StatPanel icon={Clock} label="Load" value="92%" trend="5" color="amber" />
      </div>

      {activeTab === 'approvals' ? (
        <div className="space-y-12">
          <div className="flex items-center justify-between">
             <h2 className="text-2xl font-black uppercase tracking-tighter italic">Pending Verifications</h2>
             <span className="bg-amber-100 text-amber-700 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] italic border border-amber-200">
               {pendingGarages.length} Units Awaiting Audit
             </span>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {pendingGarages.length > 0 ? (
              pendingGarages.map(garage => (
                <div key={garage._id} className="bg-white p-10 rounded-[44px] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col lg:flex-row items-center gap-12">
                  <div className="w-24 h-24 rounded-[32px] bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <Building2 size={40} />
                  </div>
                  
                  <div className="flex-grow text-center lg:text-left">
                    <h3 className="text-3xl font-black uppercase tracking-tighter italic mb-4">{garage.name}</h3>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-8 items-center">
                       <div className="flex items-center gap-3 text-gray-400">
                         <MapPin size={18} />
                         <span className="text-xs font-black uppercase tracking-widest italic">{garage.location?.address}</span>
                       </div>
                       <div className="flex items-center gap-3 text-gray-400">
                         <Phone size={18} />
                         <span className="text-xs font-black uppercase tracking-widest italic">{garage.contactNumber}</span>
                       </div>
                       <div className="flex items-center gap-3 text-gray-400">
                         <Layers size={18} />
                         <span className="text-xs font-black uppercase tracking-widest italic">Unit: {garage.owner?.name || 'Assigned Owner'}</span>
                       </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                     <button 
                       onClick={() => handleApprove(garage._id, 'APPROVED')}
                       className="bg-emerald-500 text-white px-10 py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-100 hover:scale-105 transition-all flex items-center gap-3 italic"
                     >
                       <Check size={20} /> Verify Unit
                     </button>
                     <button 
                       onClick={() => handleApprove(garage._id, 'REJECTED')}
                       className="bg-red-500 text-white px-10 py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 hover:scale-105 transition-all flex items-center gap-3 italic"
                     >
                       <X size={20} /> Reject Audit
                     </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-gray-50/50 p-32 rounded-[50px] border-4 border-dashed border-gray-100 text-center">
                 <AlertCircle size={80} className="mx-auto text-gray-200 mb-8" />
                 <p className="text-4xl font-black uppercase tracking-[0.2em] text-gray-200 italic select-none">Audit Queue Fully Sanitized</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[50px] border border-gray-100 shadow-2xl overflow-hidden min-h-[600px]">
           <div className="p-12 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
              <h2 className="text-2xl font-black uppercase tracking-tighter italic">Operational Entity Matrix</h2>
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input placeholder="Locate Entity..." className="pl-14 pr-8 py-5 bg-white rounded-[30px] border border-gray-100 focus:border-indigo-600 outline-none font-bold italic tracking-tight" />
              </div>
           </div>
           
           <div className="overflow-x-auto">
             <table className="w-full">
               <thead>
                 <tr className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 bg-gray-50/50 italic">
                   <th className="px-12 py-8 text-left">Entity ID / Name</th>
                   <th className="px-12 py-8 text-left">Classification</th>
                   <th className="px-12 py-8 text-left">Network Status</th>
                   <th className="px-12 py-8 text-right">Strategic Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                 {[1, 2, 3, 4, 5].map(i => (
                   <tr key={i} className="hover:bg-gray-50/50 transition-all group">
                     <td className="px-12 py-10">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 rounded-3xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-xl italic group-hover:scale-110 transition-transform">U{i}</div>
                          <div>
                            <p className="text-lg font-black tracking-tighter italic uppercase text-gray-800">Entity Node {i}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">node_v{i}42@matrix.com</p>
                          </div>
                        </div>
                     </td>
                     <td className="px-12 py-10">
                        <span className="bg-gray-100 text-gray-600 px-5 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest italic group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                           {i % 2 === 0 ? 'Senior Staff' : 'Premium Client'}
                        </span>
                     </td>
                     <td className="px-12 py-10">
                        <div className="flex items-center gap-2">
                           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_rgb(16,185,129)]"></div>
                           <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 italic">Operational</span>
                        </div>
                     </td>
                     <td className="px-12 py-10 text-right">
                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button className="p-4 bg-gray-900 text-white rounded-[20px] shadow-xl hover:scale-110 active:scale-95 transition-all"><Settings size={20} /></button>
                           <button className="p-4 bg-indigo-600 text-white rounded-[20px] shadow-xl hover:scale-110 active:scale-95 transition-all"><MoreVertical size={20} /></button>
                        </div>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
