import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { MapPin, Calendar, CreditCard, ChevronRight, ArrowLeft, Package, User } from 'lucide-react';
import toast from 'react-hot-toast';

const BookingForm = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { garage, service } = state || {};

  const [formData, setFormData] = useState({
    pickupAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    scheduledDate: ''
  });
  const [loading, setLoading] = useState(false);

  if (!garage || !service) {
    navigate('/');
    return null;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: { ...formData[parent], [child]: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/bookings', {
        garageId: garage._id,
        serviceId: service._id,
        ...formData
      });
      toast.success('Booking successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 font-sans">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 mb-8 font-bold transition-all group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1" />
        <span className="uppercase tracking-widest text-xs">Customize Selection</span>
      </button>

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-indigo-600 p-8 text-white">
          <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Checkout Details</h1>
          <div className="flex items-center gap-4 text-indigo-100 font-bold uppercase tracking-widest text-xs">
            <span className="bg-indigo-500 px-3 py-1 rounded-full">{service.name}</span>
            <ChevronRight size={16} />
            <span>{garage.name}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left: Address Info */}
            <div className="space-y-8">
              <h2 className="text-xl font-bold text-gray-900 border-b pb-4 flex items-center gap-2">
                <MapPin className="text-indigo-600" /> Pickup Address
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 pl-1">Street Address</label>
                  <input
                    name="pickupAddress.street"
                    type="text"
                    required
                    className="w-full px-4 py-3 border-2 border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:border-indigo-500 focus:outline-none transition-all font-bold text-gray-700"
                    placeholder="123 Main St"
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 pl-1">City</label>
                    <input
                      name="pickupAddress.city"
                      type="text"
                      required
                      className="w-full px-4 py-3 border-2 border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:border-indigo-500 focus:outline-none transition-all font-bold text-gray-700"
                      placeholder="Portland"
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 pl-1">State</label>
                    <input
                      name="pickupAddress.state"
                      type="text"
                      required
                      className="w-full px-4 py-3 border-2 border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:border-indigo-500 focus:outline-none transition-all font-bold text-gray-700"
                      placeholder="OR"
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 pl-1">Zip Code</label>
                  <input
                    name="pickupAddress.zipCode"
                    type="text"
                    required
                    className="w-full px-4 py-3 border-2 border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:border-indigo-500 focus:outline-none transition-all font-bold text-gray-700"
                    placeholder="97201"
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Right: Date & Summary */}
            <div className="space-y-8">
              <h2 className="text-xl font-bold text-gray-900 border-b pb-4 flex items-center gap-2">
                <Calendar className="text-indigo-600" /> Schedule
              </h2>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-1.5 pl-1">Service Date</label>
                <input
                  name="scheduledDate"
                  type="date"
                  required
                  className="w-full px-4 py-3 border-2 border-gray-100 rounded-2xl bg-gray-50 focus:bg-white focus:border-indigo-500 focus:outline-none transition-all font-bold text-gray-700"
                  onChange={handleChange}
                />
              </div>

              <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100 mt-10">
                <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6">Service Summary</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <span className="text-sm font-bold text-gray-600 uppercase tracking-tight">{service.name}</span>
                    <span className="text-lg font-black text-indigo-600 tracking-tighter">${service.price}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <span>Pickup & Delivery Fee</span>
                    <span className="bg-white px-2 py-0.5 rounded shadow-sm text-xs">Included</span>
                  </div>
                  <hr className="border-gray-200 border-dashed my-6" />
                  <div className="flex justify-between items-end px-2">
                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Grand Total</span>
                    <span className="text-3xl font-black text-gray-900 tracking-tighter">${service.price}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 active:scale-95 flex items-center justify-center gap-3"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <>
                    Confirm Booking
                    <ChevronRight size={20} />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
