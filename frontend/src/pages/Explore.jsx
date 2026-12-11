import React, { useEffect, useState } from 'react';
import { Search, Filter } from 'lucide-react';
import api from '../api';
import CarCard from '../components/CarCard';

export default function Explore() {
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState('');
  const [vehicleType, setVehicleType] = useState('All');
  const [minSeats, setMinSeats] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (vehicleType !== 'All') params.vehicle_type = vehicleType;
      if (minSeats) params.min_seats = Number(minSeats);

      const res = await api.get('/api/cars', { params });
      setCars(res.data);
    } catch (err) {
      console.error('Failed to load cars', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [vehicleType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCars();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Explore Cars & Tour Trips</h1>
        <p className="text-slate-600 mt-1">
          Filter available vehicles by destination, vehicle class, or required group seats.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search route (e.g. Lucknow, Ayodhya, Varanasi) or car..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Vehicle Types</option>
            <option value="Sedan">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="Tempo Traveller">Tempo Traveller</option>
            <option value="Hatchback">Hatchback</option>
          </select>
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="20"
            placeholder="Min seats"
            value={minSeats}
            onChange={(e) => setMinSeats(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shrink-0"
          >
            Search
          </button>
        </div>
      </form>

      {/* Results Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading available trips...</div>
      ) : cars.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-lg font-semibold text-slate-800">No matching trips found.</p>
          <p className="text-sm text-slate-500 mt-1">Try clearing filters or searching a different city.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}