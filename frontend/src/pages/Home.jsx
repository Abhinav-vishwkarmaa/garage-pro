import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { MapPin, Phone, Star, ArrowRight, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchGarages();
  }, []);

  const fetchGarages = async () => {
    try {
      const res = await API.get('/garages');
      setGarages(res.data.data);
    } catch (err) {
      toast.error('Failed to load garages');
    } finally {
      setLoading(false);
    }
  };

  const filteredGarages = garages.filter(garage => {
    const nameMatch = garage.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const addressMatch = garage.location?.address?.toLowerCase().includes(searchTerm.toLowerCase());
    return nameMatch || addressMatch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Professional Garage Services
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
          Book your vehicle service with convenient pickup and delivery. Expert care for your ride, right from your doorstep.
        </p>
        
        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-4 border border-gray-200 rounded-2xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
            placeholder="Search by garage name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl h-64 animate-pulse border border-gray-100"></div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Featured Garages</h2>
            <span className="text-sm font-medium text-gray-500">{filteredGarages.length} results found</span>
          </div>

          {filteredGarages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGarages.map((garage) => (
                <div key={garage._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                        {garage.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-yellow-50 text-yellow-700 px-2 py-1 rounded-lg text-sm font-bold">
                        <Star size={14} fill="currentColor" />
                        <span>4.5</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-start gap-2 text-gray-500">
                        <MapPin size={18} className="mt-0.5 flex-shrink-0 text-indigo-400" />
                        <span className="text-sm">{garage.location.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Phone size={18} className="flex-shrink-0 text-indigo-400" />
                        <span className="text-sm font-mono">{garage.contactNumber}</span>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm line-clamp-2 mb-6">
                      {garage.description || "Expert automotive services with certified technicians and state-of-the-art equipment."}
                    </p>

                    <Link 
                      to={`/garages/${garage._id}`}
                      className="flex items-center justify-center gap-2 w-full bg-gray-50 border border-gray-200 text-gray-700 py-3 rounded-xl hover:bg-indigo-600 hover:text-white hover:border-transparent transition-all font-bold"
                    >
                      View Details
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
              <p className="text-xl text-gray-500 font-medium italic">No garages found matching your search.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;
