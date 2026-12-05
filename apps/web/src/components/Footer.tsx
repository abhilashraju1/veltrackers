import Link from 'next/link';
import { ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] text-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#0B1220] text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-display font-extrabold text-base tracking-tight text-[#0B1220]">
              VEL<span className="text-[#2563EB]">TRACKERS</span>
            </span>
          </Link>
          <p className="text-sm text-[#64748B] leading-relaxed">
            InvisiTrack UK Ltd — Automotive GPS tracking, Thatcham S5/S7 approved security, CAN-bus immobilisers,
            and commercial fleet hardware.
          </p>
          <p className="text-xs text-[#64748B] flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Highfield Garage, Frizinghall Road, Bradford BD9 4JB</span>
          </p>
        </div>

        <div>
          <h3 className="font-display font-semibold text-[#0B1220] text-sm mb-3.5">Trackers &amp; Security</h3>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li>
              <Link href="/products" className="hover:text-[#2563EB] transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/products?install=without" className="hover:text-[#2563EB] transition-colors">
                Self-Install Trackers
              </Link>
            </li>
            <li>
              <Link href="/products?install=with" className="hover:text-[#2563EB] transition-colors">
                Professionally Fitted Systems
              </Link>
            </li>
            <li>
              <Link href="/products?category=Ghost+Immobiliser" className="hover:text-[#2563EB] transition-colors">
                Ghost Immobilisers
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display font-semibold text-[#0B1220] text-sm mb-3.5">By Vehicle &amp; Platform</h3>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li>
              <Link href="/vehicles/cars" className="hover:text-[#2563EB] transition-colors">
                Cars &amp; Keyless 4x4s
              </Link>
            </li>
            <li>
              <Link href="/vehicles/vans" className="hover:text-[#2563EB] transition-colors">
                Vans &amp; Commercial
              </Link>
            </li>
            <li>
              <Link href="/vehicles/motorhomes" className="hover:text-[#2563EB] transition-colors">
                Motorhomes &amp; Caravans
              </Link>
            </li>
            <li>
              <Link href="/vehicles/plant-machinery" className="hover:text-[#2563EB] transition-colors">
                Plant &amp; Machinery
              </Link>
            </li>
            <li>
              <Link href="/fleet-tracking" className="hover:text-[#2563EB] transition-colors">
                Interactive Fleet Demo
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display font-semibold text-[#0B1220] text-sm mb-3.5">Customer Support</h3>
          <ul className="space-y-2.5 text-sm text-[#64748B]">
            <li>
              <Link href="/track" className="hover:text-[#2563EB] transition-colors">
                Track My Booking
              </Link>
            </li>
            <li>
              <Link href="/certifications" className="hover:text-[#2563EB] transition-colors">
                Certifications &amp; Compliance
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#2563EB] transition-colors">
                About Veltrackers
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#2563EB] transition-colors">
                Contact &amp; Quote Enquiry
              </Link>
            </li>
            <li className="pt-1 flex items-center gap-2 text-[#0B1220] font-medium">
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <a href="tel:+447845991999" className="font-mono hover:text-[#2563EB]">
                07845 991999
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <a href="mailto:info@veltrackers.co.uk" className="hover:text-[#2563EB]">
                info@veltrackers.co.uk
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E2E8F0] py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>© {new Date().getFullYear()} VELTRACKERS (InvisiTrack UK Ltd). All rights reserved.</span>
          <span>Thatcham S5/S7 • TASSA • UKCA • Bradford BD9</span>
        </div>
      </div>
    </footer>
  );
}
