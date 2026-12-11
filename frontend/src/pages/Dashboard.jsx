import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Plus, Check, X, Car, Calendar, Users, ShieldCheck } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import PaymentRoadmapBanner from '../components/PaymentRoadmapModal';

export default function Dashboard() {
  const { user, loading, refreshUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [busy, setBusy] = useState(false);

  // Car Owner: New Listing Form State
  const [showNewCar, setShowNewCar] = useState(false);
  const [newCar, setNewCar] = useState({
    title: '',
    vehicle_model: '',
    vehicle_type: 'SUV',
    plate_number: '',
    route_from: '',
    route_to: '',
    trip_date: '2026-12-30',
    description: '',
    price_per_seat_estimate: 500,
    total_capacity: 6,
    driver_id: '',
  });

  // Driver: Status Update State
  const [driverStatus, setDriverStatus] = useState('Available');

  const loadDashboardData = async () => {
    try {
      const [bRes, cRes, dRes] = await Promise.all([
        api.get('/api/bookings'),
        api.get('/api/cars'),
        api.get('/api/drivers'),
      ]);
      setBookings(bRes.data);
      setCars(cRes.data);
      setDrivers(dRes.data);
    } catch (err) {
      console.error('Dashboard load error', err);
    }
  };

  useEffect(() => {
    if (user) {
      setDriverStatus(user.driver_profile?.status || 'Available');
      loadDashboardData();
    }
  }, [user]);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading workspace...</div>;
  if (!user) return <Navigate to="/login" replace />;

  const handleBookingStatus = async (bookingId, status) => {
    setBusy(true);
    try {
      await api.patch(`/api/bookings/${bookingId}/status`, { status });
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCar = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/api/cars', {
        ...newCar,
        total_capacity: Number(newCar.total_capacity),
        price_per_seat_estimate: Number(newCar.price_per_seat_estimate),
        driver_id: newCar.driver_id ? Number(newCar.driver_id) : null,
      });
      setShowNewCar(false);
      setNewCar({
        title: '',
        vehicle_model: '',
        vehicle_type: 'SUV',
        plate_number: '',
        route_from: '',
        route_to: '',
        trip_date: '2026-12-30',
        description: '',
        price_per_seat_estimate: 500,
        total_capacity: 6,
        driver_id: '',
      });
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not create listing.');
    } finally {
      setBusy(false);
    }
  };

  const handleClaimTrip = async (carId) => {
    setBusy(true);
    try {
      await api.post(`/api/cars/${carId}/claim-driver`);
      await refreshUser();
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not claim trip.');
    } finally {
      setBusy(false);
    }
  };

  const handleDriverStatusSave = async () => {
    setBusy(true);
    try {
      await api.patch('/api/drivers/me', { status: driverStatus });
      await refreshUser();
      alert('Driver status updated.');
    } finally {
      setBusy(false);
    }
  };

  const statusBadge = (status) => {
    const map = {
      Pending: 'bg-amber-100 text-amber-800',
      Accepted: 'bg-emerald-100 text-emerald-800',
      Rejected: 'bg-red-100 text-red-700',
      Completed: 'bg-indigo-100 text-indigo-800',
      Cancelled: 'bg-slate-200 text-slate-700',
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  const myOwnedCars = cars.filter((c) => c.owner_id === user.id);
  const myAssignedCars = cars.filter((c) => c.driver_id === user.id);
  const openDriverTrips = cars.filter((c) => !c.driver_id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-indigo-50 text-indigo-700">
            {user.role} Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Hello, {user.full_name}
          </h1>
          <p className="text-sm text-slate-500">
            {user.email} • {user.phone}
          </p>
        </div>

        {user.role === 'traveller' && (
          <Link
            to="/explore"
            className="px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition self-start sm:self-center"
          >
            + Book a New Trip
          </Link>
        )}

        {user.role === 'owner' && (
          <button
            onClick={() => setShowNewCar(!showNewCar)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition self-start sm:self-center"
          >
            <Plus className="w-4 h-4" /> List New Vehicle / Trip
          </button>
        )}
      </div>

      {/* ================= CAR OWNER VIEW ================= */}
      {user.role === 'owner' && (
        <>
          {showNewCar && (
            <form
              onSubmit={handleCreateCar}
              className="bg-white p-6 rounded-2xl border border-indigo-200 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-bold text-slate-900">Create New Car & Tour Listing</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Trip Title (e.g. Agra Taj Tour)"
                  value={newCar.title}
                  onChange={(e) => setNewCar({ ...newCar, title: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Vehicle Model (e.g. Innova Crysta)"
                  value={newCar.vehicle_model}
                  onChange={(e) => setNewCar({ ...newCar, vehicle_model: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <select
                  value={newCar.vehicle_type}
                  onChange={(e) => setNewCar({ ...newCar, vehicle_type: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="SUV">SUV</option>
                  <option value="Sedan">Sedan</option>
                  <option value="Tempo Traveller">Tempo Traveller</option>
                  <option value="Hatchback">Hatchback</option>
                </select>
              </div>

              <div className="grid sm:grid-cols-4 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Plate Number"
                  value={newCar.plate_number}
                  onChange={(e) => setNewCar({ ...newCar, plate_number: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="From City"
                  value={newCar.route_from}
                  onChange={(e) => setNewCar({ ...newCar, route_from: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="To City"
                  value={newCar.route_to}
                  onChange={(e) => setNewCar({ ...newCar, route_to: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="date"
                  required
                  value={newCar.trip_date}
                  onChange={(e) => setNewCar({ ...newCar, trip_date: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Total Bookable Seats</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={newCar.total_capacity}
                    onChange={(e) => setNewCar({ ...newCar, total_capacity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Est. Price/Seat (₹)</label>
                  <input
                    type="number"
                    min="50"
                    required
                    value={newCar.price_per_seat_estimate}
                    onChange={(e) => setNewCar({ ...newCar, price_per_seat_estimate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Assign Driver (Optional)</label>
                  <select
                    value={newCar.driver_id}
                    onChange={(e) => setNewCar({ ...newCar, driver_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">Leave Open for Drivers</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} ({d.driver_profile?.experience_years} yrs exp)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                rows="2"
                placeholder="Vehicle amenities, pickup rules, or tour notes..."
                value={newCar.description}
                onChange={(e) => setNewCar({ ...newCar, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  Publish Listing
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewCar(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* My Listed Cars & Seat Capacity */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">My Listed Vehicles & Seat Capacity</h2>
            {myOwnedCars.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
                You haven&apos;t listed any vehicles yet. Click &quot;List New Vehicle / Trip&quot; above.
              </p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {myOwnedCars.map((car) => (
                  <div key={car.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900">{car.title}</h3>
                        <p className="text-xs text-slate-500">
                          {car.vehicle_model} • {car.plate_number} • {car.route_from} → {car.route_to} ({car.trip_date})
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        {car.available_seats} / {car.total_capacity} Available
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Assigned Driver:{' '}
                      <strong>{car.driver ? car.driver.full_name : 'Unassigned (Open)'}</strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* ================= DRIVER VIEW ================= */}
      {user.role === 'driver' && (
        <div className="space-y-8">
          {/* Driver Availability Control */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                Driver Profile & Availability Status
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                License: {user.driver_profile?.license_number} • Experience: {user.driver_profile?.experience_years} Years
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={driverStatus}
                onChange={(e) => setDriverStatus(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Available">Available</option>
                <option value="Assigned">Assigned</option>
                <option value="On Trip">On Trip</option>
                <option value="Off Duty">Off Duty</option>
              </select>
              <button
                onClick={handleDriverStatusSave}
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                Update
              </button>
            </div>
          </div>

          {/* Assigned Trips */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">My Assigned Trips</h2>
            {myAssignedCars.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
                No trips assigned to you yet. Claim an open opportunity below.
              </p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {myAssignedCars.map((car) => (
                  <div key={car.id} className="bg-white p-5 rounded-2xl border border-indigo-200 shadow-sm space-y-2">
                    <h3 className="font-bold text-slate-900">{car.title}</h3>
                    <p className="text-xs text-slate-600">
                      Vehicle: {car.vehicle_model} ({car.plate_number}) • Owner: {car.owner.full_name}
                    </p>
                    <p className="text-xs text-slate-600">
                      Route: <strong>{car.route_from} → {car.route_to}</strong> on {car.trip_date}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700">
                      Booked Seats: {car.total_capacity - car.available_seats} / {car.total_capacity}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Open Driving Opportunities */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">Open Driving Opportunities</h2>
            {openDriverTrips.length === 0 ? (
              <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
                All listed trips currently have assigned drivers.
              </p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {openDriverTrips.map((car) => (
                  <div key={car.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-slate-900">{car.title}</h3>
                      <p className="text-xs text-slate-600">
                        {car.vehicle_model} • {car.route_from} → {car.route_to} ({car.trip_date})
                      </p>
                    </div>
                    <button
                      onClick={() => handleClaimTrip(car.id)}
                      disabled={busy}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shrink-0"
                    >
                      Accept Trip
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= SHARED BOOKING REQUESTS & HISTORY ================= */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          {user.role === 'owner'
            ? 'Incoming Booking Requests & History'
            : user.role === 'driver'
            ? 'Passenger Manifest on Assigned Trips'
            : 'My Booking Requests & Trip History'}
        </h2>

        {bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
            No booking records yet.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Trip & Vehicle</th>
                    <th className="px-5 py-3.5">Traveller</th>
                    <th className="px-5 py-3.5">Seats</th>
                    <th className="px-5 py-3.5">Pickup & Notes</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{b.car.title}</p>
                        <p className="text-xs text-slate-500">
                          {b.car.route_from} → {b.car.route_to} ({b.car.trip_date})
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">{b.traveller.full_name}</p>
                        <p className="text-xs text-slate-500">{b.traveller.phone}</p>
                      </td>
                      <td className="px-5 py-4 font-bold text-indigo-600">
                        {b.seats_requested} seat(s)
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>
                          <strong>Pickup:</strong> {b.pickup_point}
                        </p>
                        {b.notes && <p className="text-slate-500 mt-0.5">{b.notes}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        {/* Car Owner Actions */}
                        {user.role === 'owner' && b.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleBookingStatus(b.id, 'Accepted')}
                              disabled={busy}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              <Check className="w-3.5 h-3.5" /> Accept
                            </button>
                            <button
                              onClick={() => handleBookingStatus(b.id, 'Rejected')}
                              disabled={busy}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        )}

                        {(user.role === 'owner' || user.role === 'driver') && b.status === 'Accepted' && (
                          <button
                            onClick={() => handleBookingStatus(b.id, 'Completed')}
                            disabled={busy}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                          >
                            Mark Completed
                          </button>
                        )}

                        {/* Traveller Action */}
                        {user.role === 'traveller' && (b.status === 'Pending' || b.status === 'Accepted') && (
                          <button
                            onClick={() => handleBookingStatus(b.id, 'Cancelled')}
                            disabled={busy}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <PaymentRoadmapBanner />
    </div>
  );
}