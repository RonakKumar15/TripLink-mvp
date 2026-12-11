import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Car, UserCheck, ArrowRight, CheckCircle } from 'lucide-react';
import PaymentRoadmapBanner from '../components/PaymentRoadmapModal';

export default function Home() {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/30 border border-indigo-400/30 text-indigo-200">
              Three-Sided Mobility & Tour Marketplace
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Connecting Travellers, Car Owners & Verified Drivers on One Trip Platform.
            </h1>
            <p className="text-lg text-indigo-100 leading-relaxed">
              Book individual seats or full group vehicles for city and outstation tours. Car Owners manage live seat capacity, Travellers request instant seats, and Drivers claim verified tour opportunities.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-indigo-900 font-bold hover:bg-indigo-50 transition shadow-lg"
              >
                Explore Cars & Trips <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600/80 border border-indigo-400/40 text-white font-semibold hover:bg-indigo-600 transition"
              >
                Join as Traveller, Owner or Driver
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 User Groups Value Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900">Built for Every Role in the Journey</h2>
          <p className="text-slate-600 mt-2">
            Role-specific dashboards keep seat availability, booking approvals, and driver assignments synchronized.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Travellers */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">1. For Travellers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Browse curated outstation tours and shared intercity rides. Inspect vehicle specs, assigned driver profiles, and exact remaining seats before requesting 1 or multiple seats.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Search by city, route, or vehicle type
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Book single or multi-seat group slots
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Live status tracking & booking history
              </li>
            </ul>
          </div>

          {/* Car Owners */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Car className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">2. For Car Owners</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              List your SUVs, Sedans, or Tempo Travellers with total seating capacity. Review incoming booking requests and automatically update remaining seats upon approval.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Total vs. remaining seat capacity control
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> One-click Accept / Reject booking workflow
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Assign registered drivers to your vehicles
              </li>
            </ul>
          </div>

          {/* Drivers */}
          <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">3. For Drivers</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Showcase your license credentials, driving experience, and availability status. View open trips needing a driver and manage your assigned tour schedule.
            </p>
            <ul className="space-y-2 text-sm text-slate-700 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Public driver profile & status badge
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> Claim open driving opportunities
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" /> View manifest & mark trips Completed
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Future Payment Architecture Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PaymentRoadmapBanner />
      </section>
    </div>
  );
}