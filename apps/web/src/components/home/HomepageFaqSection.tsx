'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SectionHeader } from '@/components/ui/Primitives';

const FAQ_ITEMS = [
  {
    id: 'faq-install-vs-self',
    question: 'What is the difference between Self-Install and Professionally Fitted trackers?',
    answer:
      'Self-install trackers (such as OBD-II, battery-terminal, and magnetic GPS pods) can be fitted directly without an engineer visit. Professionally fitted systems—including Thatcham S5, Thatcham S7, and Autowatch Ghost-II immobilisers—are concealed and wired into the vehicle by a qualified technician.',
  },
  {
    id: 'faq-s5-vs-s7',
    question: 'Do insurers require Thatcham S5, Thatcham S7, or a Ghost-II immobiliser?',
    answer:
      'Requirements depend on your insurer and vehicle value. Thatcham S7 provides 24/7 stolen vehicle monitoring, while Thatcham S5 adds Automatic Driver Recognition (ADR) tags to protect against key cloning or relay theft. CAN-bus immobilisers such as Ghost-II prevent the engine from starting without a custom PIN sequence.',
  },
  {
    id: 'faq-subscriptions',
    question: 'Are monitoring subscriptions included or optional?',
    answer:
      'Each product page clearly lists its included subscription plan or optional monitoring bundle. Where multi-year or roaming packages are available, pricing is validated server-side against the selected product.',
  },
  {
    id: 'faq-booking-tracking',
    question: 'How do I check my booking, fitting slot, or VAT invoice?',
    answer:
      'After submitting a booking or quotation enquiry, you receive a secure customer tracking link with your booking reference and access token. You can view status updates and invoices on the Track My Booking page.',
  },
];

export function HomepageFaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section aria-labelledby="faq-heading" className="bg-[#F8FAFC] border-t border-[#E2E8F0]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <SectionHeader
          eyebrow="Customer Guidance"
          title="Frequently asked questions"
          description="Clear answers on Thatcham approvals, self-install hardware, fitting appointments, and booking tracking."
        />

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden"
              >
                <button
                  type="button"
                  id={`${item.id}-btn`}
                  aria-expanded={isOpen}
                  aria-controls={`${item.id}-panel`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  <span className="font-display font-semibold text-sm sm:text-base text-[#0B1220]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#2563EB]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={`${item.id}-panel`}
                    role="region"
                    aria-labelledby={`${item.id}-btn`}
                    className="px-5 pb-5 pt-1 text-sm text-[#64748B] leading-relaxed border-t border-[#E2E8F0]/60"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
