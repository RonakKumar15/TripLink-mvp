import React, { useEffect, useState } from 'react';
import { Award, MapPin, Phone, ShieldCheck } from 'lucide-react';
import api from '../api';

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/api/drivers'), api.get('/api/cars')])
      .then(([dRes, cRes]) => {
        setDrivers(dRes.data);
        setCars(cRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const getAssignedCar = (driverId) => cars.find((c) => c.driver_id === driverId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Verified TripLink Drivers</h1>
        <p className="text-slate-600 mt-1">
          Inspect driver credentials, years of experience, vehicle associations, and live availability status.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading driver directory...</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {drivers.map((driver) => {
            const profile = driver.driver_profile || {};
            const assignedCar = getAssignedCar(driver.id);

            return (
              <div
                key={driver.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{driver.full_name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" /> {profile.city || 'India'}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        profile.status === 'Available'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-indigo-100 text-indigo-800'
                      }`}
                    >
                      {profile.status || 'Available'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">{profile.bio}</p>

                  <div className="pt-2 space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-indigo-600" />
                      <span>
                        Experience: <strong>{profile.experience_years || 1} Years</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>
                        License: <span className="font-mono">{profile.license_number}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span>{driver.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs">
                  {assignedCar ? (
                    <div className="bg-indigo-50 text-indigo-900 p-2.5 rounded-xl">
                      Assigned Vehicle: <strong>{assignedCar.vehicle_model}</strong> ({assignedCar.route_from} → {assignedCar.route_to})
                    </div>
                  ) : (
                    <div className="bg-slate-50 text-slate-600 p-2.5 rounded-xl">
                      No active vehicle assigned — open for new trips.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}