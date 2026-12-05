'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { resolveAndScrubCustomerToken } from '@/lib/customerToken';

interface FeedbackResponse {
  id: string;
  rating: number;
  directSocialRedirect: string | null;
  message: string;
}

export default function FeedbackPage() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id || '';

  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [socialChannel, setSocialChannel] = useState<'GOOGLE' | 'INSTAGRAM' | 'FACEBOOK'>('GOOGLE');
  const [comment, setComment] = useState('');
  const [token, setToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FeedbackResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) return;
    setToken(resolveAndScrubCustomerToken(`booking_${bookingId}`));
  }, [bookingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !comment.trim()) {
      setError('Please enter both your name and feedback comments.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<FeedbackResponse>('/feedback', {
        method: 'POST',
        headers: token ? { 'X-Customer-Token': token } : undefined,
        body: JSON.stringify({
          bookingId,
          customerName: customerName.trim(),
          rating,
          comment: comment.trim(),
          socialChannel,
        }),
      });
      setResult(res);
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('Unauthorized') || msg.includes('Forbidden')) {
        setError('A valid customer booking token is required to submit feedback for this booking.');
      } else {
        setError(msg || 'Could not submit feedback right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 sm:px-6">
      <div className="max-w-lg mx-auto space-y-6">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#2563EB]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Veltrackers
        </Link>

        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E2E8F0] bg-white">
            <span className="text-xs uppercase tracking-wider text-[#2563EB] font-semibold">
              Customer Journey &amp; Feedback
            </span>
            <h1 className="font-display text-xl font-bold text-[#0B1220] mt-0.5">
              Booking <span className="font-mono">{bookingId}</span>
            </h1>
          </div>

          {result ? (
            <div className="p-6 sm:p-8 text-center space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#047857] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#0B1220]">
                  Feedback Recorded ({result.rating}/5)
                </h2>
                <p className="text-sm text-[#64748B]">{result.message}</p>
              </div>

              {result.directSocialRedirect && (
                <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-blue-200 space-y-3 text-left">
                  <p className="text-xs text-[#1E293B]">
                    Optionally share your experience on {socialChannel} (available equally for all ratings):
                  </p>
                  <a
                    href={result.directSocialRedirect}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 w-full px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                  >
                    Open {socialChannel} Review Page <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              )}

              <Link
                href="/track"
                className="min-h-[44px] inline-flex items-center justify-center px-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0B1220]"
              >
                Return to Booking Tracking
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-[#B91C1C] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-[#0B1220] mb-2">
                  How was your booking &amp; installation experience?
                </p>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      aria-label={`Rate ${star} out of 5`}
                      onClick={() => setRating(star)}
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${
                        star <= rating
                          ? 'bg-amber-50 border-amber-300 text-amber-500'
                          : 'bg-white border-[#E2E8F0] text-slate-300'
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current" aria-hidden="true" />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-bold text-[#0B1220] font-mono">{rating}/5</span>
                </div>
              </div>

              <div>
                <label htmlFor="feedback-name" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                  Your Name *
                </label>
                <input
                  id="feedback-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                />
              </div>

              <div>
                <label htmlFor="feedback-channel" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                  Optional Public Review Platform
                </label>
                <select
                  id="feedback-channel"
                  value={socialChannel}
                  onChange={(e) => setSocialChannel(e.target.value as 'GOOGLE' | 'INSTAGRAM' | 'FACEBOOK')}
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0B1220]"
                >
                  <option value="GOOGLE">Google Reviews</option>
                  <option value="INSTAGRAM">Instagram (@veltrackersuk)</option>
                  <option value="FACEBOOK">Facebook Reviews</option>
                </select>
              </div>

              <div>
                <label htmlFor="feedback-comment" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                  Your Comments *
                </label>
                <textarea
                  id="feedback-comment"
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your honest feedback about our product, booking, or installation service..."
                  className="w-full p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>

              <p className="text-[11px] text-[#64748B] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                All customer ratings are treated equally without selective filtering.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
