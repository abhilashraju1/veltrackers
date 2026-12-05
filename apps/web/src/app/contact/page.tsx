'use client';

import { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');
  const [channel, setChannel] = useState('WHATSAPP');
  const [message, setMessage] = useState('');
  const [quoteId, setQuoteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ quotation: { id: string } }>('/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        name,
        phone,
        email,
        vehicleReg,
        productName: 'General Security / Fleet Quote',
        sellPrice: 299,
        channel,
        message,
      }),
    });
    setQuoteId(res.quotation.id);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 space-y-5">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">CONTACT &amp; QUOTES</span>
        <h1 className="text-3xl font-extrabold text-slate-900">Get an Instant Tracker or Fleet Quote</h1>
        <p className="text-sm text-slate-600">
          Choose how you want us to reply—WhatsApp, Email, or Phone—and our CRM routes your quote directly back to
          that channel.
        </p>
        <div className="space-y-3 text-sm text-slate-700 pt-2">
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-blue-600" /> 07845 991999 (Phone &amp; WhatsApp)
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-blue-600" /> info@veltrackers.co.uk
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-blue-600" /> Highfield Garage, Frizinghall Road, Bradford BD9 4JB
          </div>
        </div>
      </div>

      <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        {quoteId ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">Enquiry Logged ({quoteId})</h2>
            <p className="text-sm text-slate-600">We will reply directly via {channel}.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="px-3 py-2.5 rounded-xl border border-slate-300" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp *" className="px-3 py-2.5 rounded-xl border border-slate-300" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email *" className="px-3 py-2.5 rounded-xl border border-slate-300" />
              <input value={vehicleReg} onChange={(e) => setVehicleReg(e.target.value)} placeholder="Vehicle Reg (e.g. BD23 KLP)" className="px-3 py-2.5 rounded-xl border border-slate-300 uppercase" />
            </div>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
              <option value="WHATSAPP">Reply via WhatsApp</option>
              <option value="EMAIL">Reply via Email</option>
              <option value="WEBSITE">Reply via Website / SMS</option>
              <option value="PHONE">Request Phone Call</option>
            </select>
            <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us your vehicle, fleet size, or tracker preference..." className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
            <button type="submit" className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 inline-flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Send Enquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
