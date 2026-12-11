import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, ShieldCheck, Car, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import PaymentRoadmapBanner from '../components/PaymentRoadmapModal';

export default function CarDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [seatsRequested, setSeatsRequested] = useState(1);
  const [pickupPoint, setPickupPoint] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get(`/api/cars/${id}`)
      .then((res) => setCar(res.data))
      .catch(() => setError('Vehicle listing not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/api/bookings', {
        car_id: car.id,
        seats_requested: Number(seatsRequested),
        pickup_point: pickupPoint || 'Main City Junction',
        notes,
      });
      setSuccess('Booking request submitted! Redirecting to your Traveller Dashboard...');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-slate-500">Loading trip details...</div>;
  if (!car) return <div className="p-12 text-center text-red-600">{error}</div>;

  const estimatedTotal = seatsRequested * car.price_per_seat_estimate;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to Explore
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Car & Driver Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
                {car.vehicle_type} • {car.vehicle_model}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Plate: {car.plate_number}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{car.title}</h1>
            <p className="text-slate-600 text-sm leading-relaxed">{car.description}</p>

            <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-xs text-slate-500">Route</p>
                  <p className="font-bold text-slate-900">
                    {car.route_from} → {car.route_to}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-xs text-slate-500">Trip Date</p>
                  <p className="font-bold text-slate-900">{car.trip_date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-xs text-slate-500">Seat Availability</p>
                  <p className="font-bold text-emerald-700">
                    {car.available_seats} remaining out of {car.total_capacity} total
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Car className="w-5 h-5 text-slate-600" />
                <div>
                  <p className="text-xs text-slate-500">Vehicle Owner</p>
                  <p className="font-bold text-slate-900">{car.owner.full_name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Driver Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Assigned Driver Details
            </h2>
            {car.driver ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl">
                <div>
                  <p className="font-bold text-slate-900 text-base">{car.driver.full_name}</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Phone: {car.driver.phone} • Base City: {car.driver.driver_profile?.city || 'Verified'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    License: <span className="font-mono">{car.driver.driver_profile?.license_number}</span> •{' '}
                    {car.driver.driver_profile?.experience_years} yrs experience
                  </p>
                </div>
                <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {car.driver.driver_profile?.status || 'Assigned'}
                </span>
              </div>
            ) : (
              <p className="text-sm text-amber-800 bg-amber-50 p-4 rounded-xl border border-amber-200">
                No driver assigned yet. Registered Drivers can claim this trip from their Driver Dashboard.
              </p>
            )}
          </div>

          <PaymentRoadmapBanner estimatedTotal={estimatedTotal} />
        </div>

        {/* Right Column: Booking Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit space-y-5">
          <h2 className="text-xl font-bold text-slate-900">Request Seats / Booking</h2>
          <div className="p-3.5 rounded-xl bg-slate-50 flex justify-between items-center">
            <span className="text-sm text-slate-600">Remaining Slots</span>
            <span className="text-lg font-extrabold text-indigo-600">
              {car.available_seats} / {car.total_capacity}
            </span>
          </div>

          {!user ? (
            <div className="space-y-3 text-sm">
              <p className="text-slate-600">Please log in with a Traveller account to submit a booking request.</p>
              <Link
                to="/login"
                className="block w-full text-center py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700"
              >
                Login to Book
              </Link>
            </div>
          ) : user.role !== 'traveller' ? (
            <div className="p-4 rounded-xl bg-amber-50 text-amber-900 text-sm">
              You are logged in as <strong>{user.role.toUpperCase()}</strong>. Switch to or register a <strong>Traveller</strong> account to book seats.
            </div>
          ) : car.available_seats <= 0 ? (
            <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm font-semibold">
              This vehicle is currently full (0 seats remaining).
            </div>
          ) : (
            <form onSubmit={handleBooking} className="space-y-4">
              {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium">{error}</div>}
              {success && (
                <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Number of Seats (1 to {car.available_seats})
                </label>
                <input
                  type="number"
                  min="1"
                  max={car.available_seats}
                  required
                  value={seatsRequested}
                  onChange={(e) => setSeatsRequested(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred Pickup Point
                </label>
                <input
                  type="text"
                  placeholder="e.g. City Railway Station / Airport"
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Trip Notes (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Luggage count or group preferences..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-between text-sm">
                <span className="text-slate-600">Phase 2 Est. Fare:</span>
                <span className="font-bold text-slate-900">₹{estimatedTotal}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}