import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { CheckCircle2, Clock, MapPin, Package, Phone, ArrowLeft, Truck, Wrench, ShieldCheck, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const BookingStatus = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookingStatus();
    const interval = setInterval(fetchBookingStatus, 30000); // Polling every 30s
    return () => clearInterval(interval);
  }, [id]);

  const fetchBookingStatus = async () => {
    try {
      const res = await API.get(`/bookings/${id}`);
      setBooking(res.data.data);
    } catch (err) {
      toast.error('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const statusSteps = [
    { id: 'PENDING', label: 'Pending Approval', icon: Clock, desc: 'Waiting for garage to review your booking' },
    { id: 'ACCEPTED', label: 'Accepted', icon: CheckCircle2, desc: 'Garage has accepted your request' },
    { id: 'PICKUP_ASSIGNED', label: 'Pickup Assigned', icon: User, desc: 'A delivery staff has been assigned for pickup' },
    { id: 'PICKED_UP', label: 'Picked Up', icon: Truck, desc: 'Vehicle picked up and moving to workshop' },
    { id: 'IN_SERVICE', label: 'In Service', icon: Wrench, desc: 'Technicians are working on your vehicle' },
    { id: 'COMPLETED', label: 'Service Completed', icon: Package, desc: 'Work is finished and vehicle is ready' },
    { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Truck, desc: 'Vehicle is on its way back to you' },
    { id: 'DELIVERED', label: 'Delivered', icon: ShieldCheck, desc: 'Successfully delivered back to your address' }
  ];

  const getCurrentStepIndex = () => {
    return statusSteps.findIndex(step => step.id === booking?.status);
  };

  if (loading) return <div className="h-screen flex items-center justify-center animate-pulse text-indigo-600 font-bold uppercase tracking-widest text-xl">Tracking Progress...</div>;
  if (!booking) return <div className="h-screen flex items-center justify-center text-gray-500 font-bold italic">Booking not found.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 font-sans">
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-gray-400 hover:text-indigo-600 mb-10 font-bold transition-all group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1" />
        <span className="uppercase tracking-widest text-xs">Back to Hub</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Status Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-100/50">
            <h1 className="text-2xl font-black text-gray-900 mb-10 flex items-center gap-3 tracking-tighter uppercase">
              <Package className="text-indigo-600" /> Track Booking
            </h1>

            <div className="space-y-12 relative">
              {/* Vertical line connector */}
              <div className="absolute left-[23px] top-4 bottom-4 w-1 bg-gray-50 -z-10 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 w-full transition-all duration-1000"
                  style={{ height: `${(getCurrentStepIndex() / (statusSteps.length - 1)) * 100}%` }}
                ></div>
              </div>

              {statusSteps.map((step, index) => {
                const isCompleted = index < getCurrentStepIndex();
                const isCurrent = index === getCurrentStepIndex();
                const isPending = index > getCurrentStepIndex();

                return (
                  <div key={step.id} className="flex gap-6 relative group">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-4 transition-all duration-500 ${
                      isCompleted ? 'bg-indigo-600 border-indigo-100 text-white' : 
                      isCurrent ? 'bg-white border-indigo-600 text-indigo-600 shadow-lg scale-110' : 
                      'bg-white border-gray-100 text-gray-200'
                    }`}>
                      <step.icon size={20} />
                    </div>
                    <div className="pb-4">
                      <h3 className={`text-sm font-black uppercase tracking-widest ${isPending ? 'text-gray-300' : 'text-gray-900'}`}>
                        {step.label}
                      </h3>
                      <p className={`text-xs font-bold mt-1 ${isPending ? 'text-gray-300 italic' : 'text-gray-500'}`}>
                        {step.desc}
                      </p>
                      {isCurrent && (
                        <span className="inline-block mt-3 px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full animate-pulse">
                          Current Status
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Booking Summary Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-2xl">
            <h2 className="text-lg font-black mb-6 uppercase tracking-widest text-indigo-400">Order Summary</h2>
            <div className="space-y-6 pb-6 border-b border-gray-800">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Service Type</p>
                <p className="text-lg font-black tracking-tight uppercase">{booking.serviceId?.name}</p>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Total Fee</p>
                  <p className="text-2xl font-black tracking-tighter text-indigo-100">${booking.serviceId?.price}</p>
                </div>
                <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/30">
                  {booking.paymentStatus}
                </div>
              </div>
            </div>
            <div className="pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-indigo-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Service Location</p>
                  <p className="text-xs font-bold text-gray-200 mt-1 tracking-tight leading-relaxed">{booking.garageId?.name}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-lg">
            <h3 className="text-sm font-black mb-4 uppercase tracking-tighter text-gray-400">Need Help?</h3>
            <div className="flex flex-col gap-3">
              <a href={`tel:${booking.garageId?.contactNumber}`} className="flex items-center gap-3 p-4 bg-indigo-50 text-indigo-700 rounded-2xl border border-indigo-100 hover:bg-indigo-100 transition-all group">
                <Phone size={18} className="transition-transform group-hover:rotate-12" />
                <span className="text-xs font-black uppercase tracking-widest italic">{booking.garageId?.contactNumber}</span>
              </a>
              <p className="text-[10px] text-gray-400 font-bold text-center mt-2 italic">* Contact the garage directly for urgent service inquiries</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Generic Icon component to handle mock assignments if needed
const User = ({ size, className }) => <ShieldCheck size={size} className={className} />;

export default BookingStatus;
