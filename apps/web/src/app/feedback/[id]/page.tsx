'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Star, Send, ExternalLink, CheckCircle2, ArrowLeft } from 'lucide-react';
import { apiFetch } from '@/lib/api';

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
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FeedbackResponse | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<FeedbackResponse>('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          bookingId,
          customerName: customerName || 'VELTRACKERS Customer',
          rating,
          comment,
          socialChannel,
        }),
      });
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Could not submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600">
          <ArrowLeft className="w-4 h-4" /> Back to VELTRACKERS
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 bg-slate-900 text-white">
            <span className="text-xs uppercase tracking-wider text-blue-300 font-semibold">
              Customer Journey &amp; Review
            </span>
            <h1 className="text-xl font-bold mt-0.5">Booking {bookingId}</h1>
          </div>

          {result ? (
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Thank You for Your {result.rating}★ Review!</h2>
              <p className="text-sm text-slate-600">{result.message}</p>

              {result.directSocialRedirect ? (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-3">
                  <p className="text-xs text-blue-900 font-medium">
                    Share your experience directly on {socialChannel} to help other UK drivers &amp; fleet owners:
                  </p>
                  <a
                    href={result.directSocialRedirect}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                  >
                    Post Directly on {socialChannel} <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Our Bradford customer care manager has received your feedback and will follow up promptly.
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  How was your booking &amp; installation journey?
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-xl border transition ${
                        star <= rating
                          ? 'bg-amber-50 border-amber-300 text-amber-500'
                          : 'bg-white border-slate-200 text-slate-300'
                      }`}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star className="w-6 h-6 fill-current" />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-bold text-slate-700">{rating} / 5</span>
                </div>
              </div>

              <div className="text-sm">
                <label className="block font-medium text-slate-700 mb-1">Your Name</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="John Smith"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {rating >= 4 && (
                <div className="text-sm">
                  <label className="block font-medium text-slate-700 mb-1">
                    Preferred Social Review Platform
                  </label>
                  <select
                    value={socialChannel}
                    onChange={(e) => setSocialChannel(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="GOOGLE">Google Reviews (Direct Link)</option>
                    <option value="INSTAGRAM">Instagram (@veltrackers.uk)</option>
                    <option value="FACEBOOK">Facebook Reviews</option>
                  </select>
                </div>
              )}

              <div className="text-sm">
                <label className="block font-medium text-slate-700 mb-1">Comments</label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about your engineer, fitting quality, and handover..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              {error && <p className="text-xs text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
