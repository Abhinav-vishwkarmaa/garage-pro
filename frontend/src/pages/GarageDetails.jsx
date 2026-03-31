import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { MapPin, Phone, Star, ShieldCheck, Clock, CheckCircle2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const GarageDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [garage, setGarage] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchGarageDetails();
  }, [id]);

  const fetchGarageDetails = async () => {
    try {
      const [garageRes, servicesRes] = await Promise.all([
        API.get(`/garages/${id}`),
        API.get(`/garages/${id}/services`)
      ]);
      setGarage(garageRes.data.data);
      setServices(servicesRes.data.data);
    } catch (err) {
      toast.error('Failed to load garage details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookService = (service) => {
    if (!user) {
      toast.error('Please login to book a service');
      navigate('/login');
      return;
    }
    if (user.role !== 'USER') {
      toast.error('Only customers can book services');
      return;
    }
    
    // Pass service info to booking page
    navigate('/book-service', { state: { garage, service } });
  };

  if (loading) return <div className="h-screen flex items-center justify-center animate-pulse text-indigo-600 font-bold uppercase tracking-widest text-xl">Loading Experience...</div>;
  if (!garage) return <div className="h-screen flex items-center justify-center text-gray-500 font-bold italic">Garage not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 mb-8 font-bold transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span>Back to results</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-100/50">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">{garage.name}</h1>
                  {garage.approvalStatus === 'APPROVED' && (
                    <div className="bg-emerald-50 text-emerald-600 p-1.5 rounded-full" title="Verified Garage">
                      <ShieldCheck size={24} fill="currentColor" className="text-emerald-100" />
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-gray-500 font-bold">
                  <div className="flex items-center gap-1 text-sm bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full border border-yellow-100 shadow-sm">
                    <Star size={16} fill="currentColor" />
                    <span>4.8 (120+ Reviews)</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 shadow-sm">
                    <MapPin size={16} />
                    <span>{garage.location.address}</span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-gray-600 leading-relaxed text-lg italic bg-gray-50 p-6 rounded-2xl border-l-4 border-indigo-500">
              {garage.description || "Top-rated facility specializing in comprehensive vehicle diagnostics, repairs, and preventative maintenance."}
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3 tracking-tight uppercase">
              <Clock className="text-indigo-600" /> 
              Available Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service) => (
                <div key={service._id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg shadow-gray-100/30 hover:border-indigo-300 transition-all group flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{service.name}</h3>
                      <span className="text-2xl font-black text-indigo-600 tracking-tighter">${service.price}</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-6 line-clamp-3 font-medium uppercase tracking-widest">{service.description}</p>
                  </div>
                  <button 
                    onClick={() => handleBookService(service)}
                    className="w-full bg-gray-900 text-white py-3.5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-gray-900/10 hover:shadow-indigo-600/20 active:scale-95"
                  >
                    Select & Book
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sidebar info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-indigo-600 text-white p-8 rounded-3xl shadow-2xl shadow-indigo-200">
            <h3 className="text-xl font-black mb-6 uppercase tracking-widest">Why choose us?</h3>
            <ul className="space-y-4">
              {[
                "Complimentary Pickup & Delivery",
                "Certified Master Technicians",
                "Genuine Spare Parts Used",
                "Transparent Digital Estimates",
                "1-Year Service Warranty"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 font-bold text-indigo-100">
                  <CheckCircle2 size={18} className="text-indigo-300 flex-shrink-0" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
            <h3 className="text-lg font-black mb-4 uppercase tracking-tighter">Location Details</h3>
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <MapPin className="text-indigo-600 mt-1 flex-shrink-0" />
              <p className="text-sm font-bold text-gray-700 leading-relaxed uppercase tracking-tight">
                {garage.location.address}
              </p>
            </div>
            <div className="mt-6">
              <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-3">Operating Hours</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-gray-500">Mon - Sat</span>
                  <span className="text-gray-900">09:00 AM - 08:00 PM</span>
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-gray-400 italic">Sunday</span>
                  <span className="text-red-400 italic">Closed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GarageDetails;
