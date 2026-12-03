import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900">VELTRACKERS</span>
          </div>
          <p className="text-sm text-slate-500 leading-relaxed">
            InvisiTrack UK Ltd • Highfield Garage, Frizinghall Road, Bradford BD9 4JB.
            Fleet &amp; haulage live GPS, Thatcham S5/S7, and CAN-bus Ghost Immobilisers.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900 text-sm mb-3">Trackers &amp; Security</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products?install=without" className="hover:text-blue-600">Self-Install Trackers</Link></li>
            <li><Link href="/products?install=with" className="hover:text-blue-600">Fitted Systems</Link></li>
            <li><Link href="/products/scorpiontrack-quantum-self-fit-gps-tracker" className="hover:text-blue-600">ScorpionTrack Quantum</Link></li>
            <li><Link href="/products/scorpiontrack-driver-s5-vts-tracker-and-sterling-cat-2-immobiliser" className="hover:text-blue-600">ScorpionTrack S5 &amp; Immobiliser</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900 text-sm mb-3">Platform &amp; Compliance</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/fleet-tracking" className="hover:text-blue-600">10-Truck Live Fleet Demo</Link></li>
            <li><Link href="/track" className="hover:text-blue-600">Track My Booking</Link></li>
            <li><Link href="/certifications" className="hover:text-blue-600">GlobalMetrics Certificates</Link></li>
            <li><Link href="/contact" className="hover:text-blue-600">Get a Quote / Book Fitting</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-slate-900 text-sm mb-3">Direct Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>Phone / WhatsApp: 07845 991999</li>
            <li>Email: info@veltrackers.co.uk</li>
            <li>Payments: Stripe • Klarna • Clearpay</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} VELTRACKERS (Invisi Track UK Ltd). All rights reserved.
      </div>
    </footer>
  );
}
