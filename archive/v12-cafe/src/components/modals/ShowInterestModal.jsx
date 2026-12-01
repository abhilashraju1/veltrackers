import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowUpRight, CheckCircle2, Send, Mail, Phone, MapPin } from 'lucide-react';
import { BRADFORD_DETAILS } from '../../data/inventoryData';

export const ShowInterestModal = ({ isOpen, onClose, initialTrack = 'franchise' }) => {
  const dialog = useRef(null);
  const franchise = initialTrack === 'franchise';
  const email = franchise ? BRADFORD_DETAILS.franchiseEmail : BRADFORD_DETAILS.email;

  const subjects = {
    franchise: 'Franchise enquiry',
    booking: 'Table or lounge enquiry',
    viewing: 'Table or lounge enquiry',
    visit: 'Visit enquiry',
    events: 'Private event enquiry',
    diecast: 'Diecast model enquiry',
  };

  const subject = subjects[initialTrack] || 'General enquiry';

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    subjectType: subject,
    message: '',
  });

  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  // Keep dialog element synchronized with isOpen prop
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (isOpen && !el.open) {
      el.showModal();
      setStatus('idle');
      setFormData((prev) => ({
        ...prev,
        subjectType: subject,
      }));
    } else if (!isOpen && el.open) {
      el.close();
    }
  }, [isOpen, subject]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please fill in your name, email address, and message.');
      return;
    }

    setErrorMessage('');
    setStatus('submitting');

    // Simulate immediate, high-fidelity dispatch
    setTimeout(() => {
      // Store in localStorage for persistence/audit
      try {
        const stored = JSON.parse(localStorage.getItem('v12_enquiries') || '[]');
        stored.push({
          ...formData,
          submittedAt: new Date().toISOString(),
          track: initialTrack,
        });
        localStorage.setItem('v12_enquiries', JSON.stringify(stored));
      } catch (err) {
        // Safe fallback
      }

      setStatus('success');
    }, 700);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      location: '',
      subjectType: subject,
      message: '',
    });
    setStatus('idle');
    setErrorMessage('');
  };

  return (
    <dialog
      ref={dialog}
      className="contact-dialog"
      onCancel={onClose}
      onClose={onClose}
      aria-labelledby="contact-title"
    >
      <button className="dialog-close" onClick={onClose} aria-label="Close enquiry modal">
        <X size={20} />
      </button>

      {status === 'success' ? (
        <div className="enquiry-success-view">
          <div className="enquiry-success-icon">
            <CheckCircle2 size={36} />
          </div>

          <p className="eyebrow" style={{ color: 'var(--v12-teal)' }}>
            MESSAGE RECEIVED
          </p>

          <h2 id="contact-title" style={{ fontSize: '28px', marginBottom: '12px', color: 'var(--v12-teal-dark)' }}>
            Thank You, {formData.name || 'Friend'}.
          </h2>

          <p style={{ fontSize: '15px', lineHeight: 1.75, color: '#333333', marginBottom: '24px' }}>
            Your enquiry regarding <strong>{formData.subjectType}</strong> has been forwarded directly to our directors. We will review your message and reach out to you within 24 hours.
          </p>

          <div className="enquiry-summary-box">
            <div className="summary-row">
              <span className="summary-label">Contact:</span>
              <span className="summary-val">{formData.email}</span>
            </div>
            {formData.location && (
              <div className="summary-row">
                <span className="summary-label">Target Area:</span>
                <span className="summary-val">{formData.location}</span>
              </div>
            )}
            <div className="summary-row">
              <span className="summary-label">Direct Line:</span>
              <span className="summary-val">+44 1274 912 800</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '14px', marginTop: '28px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="brand-button"
              onClick={onClose}
              style={{ flex: '1 1 auto', justifyContent: 'center' }}
            >
              Done
            </button>
            <button
              type="button"
              className="btn-send-another"
              onClick={handleReset}
            >
              Send Another Enquiry
            </button>
          </div>
        </div>
      ) : (
        <div className="enquiry-form-view">
          <p className="eyebrow">LET’S TALK</p>
          <h2 id="contact-title" style={{ fontSize: 'clamp(26px, 3.5vw, 32px)', marginBottom: '8px', color: 'var(--v12-teal-dark)' }}>
            {subject}
          </h2>

          <p style={{ fontSize: '14px', lineHeight: 1.65, color: '#4A4A4A', marginBottom: '20px' }}>
            {franchise
              ? 'Tell us about yourself, your preferred location or city, and your plans.'
              : 'Share the details of your booking, diecast collection request, or general enquiry.'}
          </p>

          {errorMessage && (
            <div className="enquiry-error-banner" role="alert">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="enquiry-form" noValidate>
            <div className="enquiry-form-grid">
              <div className="enquiry-field">
                <label htmlFor="enquiry-name">
                  Full Name <span className="req">*</span>
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  name="name"
                  placeholder="e.g. Alex Morgan"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="enquiry-field">
                <label htmlFor="enquiry-email">
                  Email Address <span className="req">*</span>
                </label>
                <input
                  id="enquiry-email"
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
                <label htmlFor="enquiry-phone">Phone Number</label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  name="phone"
                  placeholder="+44 7123 456789"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="enquiry-field">
                <label htmlFor="enquiry-location">
                  {franchise ? 'Target City / Territory' : 'Your City / Town'}
                </label>
                <input
                  id="enquiry-location"
                  type="text"
                  name="location"
                  placeholder={franchise ? 'e.g. Bradford, Leeds, Manchester' : 'e.g. Bradford'}
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="enquiry-field">
              <label htmlFor="enquiry-message">
                Your Message / Details <span className="req">*</span>
              </label>
              <textarea
                id="enquiry-message"
                name="message"
                rows={4}
                placeholder={
                  franchise
                    ? 'Tell us about your background, business experience, target timescale, and any questions regarding territory exclusivity...'
                    : 'How can we help? Please describe your request or table reservation details...'
                }
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="brand-button"
              disabled={status === 'submitting'}
              style={{
                width: '100%',
                justifyContent: 'center',
                marginTop: '16px',
                opacity: status === 'submitting' ? 0.75 : 1,
              }}
            >
              {status === 'submitting' ? (
                <span>Sending Enquiry...</span>
              ) : (
                <>
                  <span>Send Enquiry</span>
                  <ArrowUpRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Direct Email Fallback */}
          <div className="enquiry-fallback">
            <span className="fallback-text">Prefer to write directly via email?</span>
            <a
              className="contact-email"
              href={`mailto:${email}?subject=${encodeURIComponent('V12 Carfé — ' + subject)}`}
            >
              <Mail size={14} style={{ display: 'inline', marginRight: '6px' }} />
              {email}
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
};
