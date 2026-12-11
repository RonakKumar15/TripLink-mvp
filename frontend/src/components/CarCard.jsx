import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, ShieldCheck, ArrowRight } from 'lucide-react';

export default function CarCard({ car }) {
  const isSoldOut = car.available_seats <= 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between">
      <div className="p-5">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
            {car.vehicle_type} • {car.vehicle_model}
          </span>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              isSoldOut
                ? 'bg-red-100 text-red-700'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isSoldOut
              ? 'Full (0 Left)'
              : `${car.available_seats} / ${car.total_capacity} Seats Available`}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1">{car.title}</h3>

        {/* Route & Date */}
        <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              <strong>{car.route_from}</strong> → <strong>{car.route_to}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Departure: {car.trip_date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Capacity: {car.total_capacity} total • {car.available_seats} remaining
            </span>
          </div>
        </div>

        {/* Driver Assignment Tag */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            {car.driver ? (
              <span>
                Driver: <strong className="text-slate-800">{car.driver.full_name}</strong>
              </span>
            ) : (
              <span className="text-amber-700 font-medium">Driver: Open for Assignment</span>
            )}
          </div>
          <span className="font-semibold text-slate-700">
            Est. ₹{car.price_per_seat_estimate}/seat
          </span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500">Owner: {car.owner.full_name}</span>
        <Link
          to={`/cars/${car.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          View Details & Book <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}