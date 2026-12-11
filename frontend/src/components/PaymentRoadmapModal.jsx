import React from 'react';
import { Wallet, Info, CheckCircle2 } from 'lucide-react';

export default function PaymentRoadmapBanner({ estimatedTotal = null }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
          <Wallet className="w-5 h-5" />
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-bold text-slate-900">
              Payment & Settlement (Future Phase Discussion — Phase 2 Scope)
            </h4>
            <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200/80 text-amber-900">
              No Live Payment in Phase 1
            </span>
          </div>

          {estimatedTotal !== null && (
            <p className="font-semibold text-slate-800">
              Illustrative Trip Estimate: ₹{estimatedTotal} (Settled offline / direct coordination in Phase 1)
            </p>
          )}

          <p className="text-slate-700 leading-relaxed">
            In <strong>Phase 1 MVP</strong>, bookings are confirmed without online payment gateway checkout so Travellers, Car Owners, and Drivers can validate seat allocation and trip workflows first.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200/70">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 mb-1">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                1. Escrow Collection
              </div>
              <p className="text-xs text-slate-600">
                UPI/Card checkout (Razorpay/Stripe) holds Traveller funds upon Car Owner acceptance.
              </p>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200/70">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 mb-1">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                2. Automated Fare Split
              </div>
              <p className="text-xs text-slate-600">
                Configurable 3-way split across Car Owner (vehicle share), Driver (trip allowance), and TripLink fee.
              </p>
            </div>
            <div className="bg-white/90 p-3 rounded-xl border border-amber-200/70">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900 mb-1">
                <Info className="w-4 h-4 text-indigo-600" />
                3. Post-Trip Payouts
              </div>
              <p className="text-xs text-slate-600">
                Settlements trigger automatically once the trip status moves to <em>Completed</em>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}