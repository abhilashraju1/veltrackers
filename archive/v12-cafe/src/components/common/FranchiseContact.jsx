import React, { useState } from 'react';
import { ArrowUpRight, Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';
import { BRADFORD_DETAILS } from '../../data/inventoryData';

export const FranchiseContact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    territory: '',
    message: '',
  });

  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please provide your name, email address, and message.');
      return;
    }

    setErrorMessage('');
    setStatus('submitting');

    setTimeout(() => {
      try {
        const stored = JSON.parse(localStorage.getItem('v12_enquiries') || '[]');
        stored.push({
          ...formData,
          submittedAt: new Date().toISOString(),
          track: 'franchise_page',
        });
        localStorage.setItem('v12_enquiries', JSON.stringify(stored));
      } catch (err) {}

      setStatus('success');
    }, 700);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      territory: '',
      message: '',
    });
    setStatus('idle');
    setErrorMessage('');
  };

  return (
    <section id="enquire" className="brand-contact brand-section">
      <div className="brand-container contact-grid">
        {/* Left Info Column */}
        <div>
          <p className="eyebrow">BECOME A FRANCHISE PARTNER</p>
          <h2>
            Your next chapter.
            <br />
            Our shared passion.
          </h2>

          <p style={{ marginTop: '16px', lineHeight: 1.8, color: '#2B2B2B', fontSize: '15px' }}>
            Join a high-margin concept combining 1:18 collector diecast retail, daily morning-to-afternoon specialty coffee, and late-night artisan desserts open daily to 2:00 AM.
          </p>

          <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={16} style={{ color: 'var(--v12-orange)', flexShrink: 0 }} />
              <span>174 Westgate, Bradford, BD1 2RN</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Phone size={16} style={{ color: 'var(--v12-orange)', flexShrink: 0 }} />
              <a href="tel:+441274912800" style={{ color: 'inherit', textDecoration: 'underline' }}>
                +44 1274 912 800
              </a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Mail size={16} style={{ color: 'var(--v12-orange)', flexShrink: 0 }} />
              <a href={`mailto:${BRADFORD_DETAILS.franchiseEmail}`} style={{ color: 'inherit', textDecoration: 'underline' }}>
                {BRADFORD_DETAILS.franchiseEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div style={{ background: '#FFFFFF', padding: '36px', borderRadius: '12px', boxShadow: '0 12px 36px rgba(0,0,0,0.08)' }}>
          {status === 'success' ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div className="enquiry-success-icon" style={{ margin: '0 auto 16px' }}>
                <CheckCircle2 size={36} />
              </div>
              <h3 style={{ fontSize: '24px', color: 'var(--v12-teal-dark)', marginBottom: '8px' }}>
                Enquiry Received
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.7, color: '#444444', marginBottom: '20px' }}>
                Thank you, <strong>{formData.name}</strong>. Your franchise enquiry for{' '}
                <strong>{formData.territory || 'your target territory'}</strong> has been routed to our corporate development directors. We will contact you within 24 hours.
              </p>
              <button
                type="button"
                className="btn-send-another"
                onClick={handleReset}
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--v12-teal-dark)', marginBottom: '6px' }}>
                Apply for an Exclusive Territory
              </h3>
              <p style={{ fontSize: '13px', color: '#555555', marginBottom: '20px' }}>
                Fill in your details below to check availability for your target city.
              </p>

              {errorMessage && (
                <div className="enquiry-error-banner" role="alert">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="enquiry-form" noValidate>
                <div className="enquiry-form-grid">
                  <div className="enquiry-field">
                    <label htmlFor="franchise-name">
                      Full Name <span className="req">*</span>
                    </label>
                    <input
                      id="franchise-name"
                      type="text"
                      name="name"
                      placeholder="e.g. Alex Morgan"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="enquiry-field">
                    <label htmlFor="franchise-email">
                      Email Address <span className="req">*</span>
                    </label>
                    <input
                      id="franchise-email"
                      type="email"
                      name="email"
                      placeholder="name@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="enquiry-form-grid">
                  <div className="enquiry-field">
                    <label htmlFor="franchise-phone">Phone Number</label>
                    <input
                      id="franchise-phone"
                      type="tel"
                      name="phone"
                      placeholder="+44 7123 456789"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="enquiry-field">
                    <label htmlFor="franchise-territory">Target Territory / City</label>
                    <input
                      id="franchise-territory"
                      type="text"
                      name="territory"
                      placeholder="e.g. Leeds, Manchester, London"
                      value={formData.territory}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="enquiry-field">
                  <label htmlFor="franchise-message">
                    Your Message / Background <span className="req">*</span>
                  </label>
                  <textarea
                    id="franchise-message"
                    name="message"
                    rows={3}
                    placeholder="Tell us about your background, investment timeline, and preferred location..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="brand-button"
                  disabled={status === 'submitting'}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
                >
                  {status === 'submitting' ? (
                    <span>Submitting Application...</span>
                  ) : (
                    <>
                      <span>Submit Franchise Enquiry</span>
                      <ArrowUpRight size={18} />
                    </>
                  )}
                </button>
              </form>

              <p className="contact-note" style={{ marginTop: '14px', textAlign: 'center' }}>
                Or email directly at{' '}
                <a
                  href={`mailto:${BRADFORD_DETAILS.franchiseEmail}`}
                  style={{ color: 'var(--v12-teal)', fontWeight: 600 }}
                >
                  {BRADFORD_DETAILS.franchiseEmail}
                </a>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
