import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ExternalLink, Heart, MapPin, ShieldAlert, Star } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const DestinationDetailsPage = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [destination, setDestination] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDestination = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/destinations/${slug}`);
        setDestination(data.data);
        const revRes = await api.get(`/reviews/destination/${data.data._id}`);
        setReviews(revRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Destination not found.');
      } finally {
        setLoading(false);
      }
    };
    loadDestination();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-red-600">{error || 'Destination not found'}</p>
        <Link to="/destinations" className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:underline">
          Back to Destinations
        </Link>
      </div>
    );
  }

  const [lng, lat] = destination.location?.coordinates || [73.8567, 18.5204];
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.04}%2C${lat - 0.04}%2C${lng + 0.04}%2C${lat + 0.04}&layer=mapnik&marker=${lat}%2C${lng}`;
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/destinations" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700">
        <ArrowLeft className="h-4 w-4" />
        <span>All Destinations</span>
      </Link>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="aspect-[21/9] w-full bg-slate-100">
          <img
            src={destination.images?.[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">
              {destination.category.replace('_', ' ')}
            </span>
            <div className="flex items-center gap-3">
              {user && (
                <button
                  type="button"
                  onClick={async () => {
                    if (saved) {
                      await api.delete(`/favourites/${destination._id}`);
                      setSaved(false);
                    } else {
                      await api.post(`/favourites/${destination._id}`);
                      setSaved(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold ${
                    saved ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-rose-500' : ''}`} />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
              )}
              <span className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                <Star className="h-4 w-4 fill-amber-500" />
                {destination.avgRating?.toFixed(1) || 'New'} ({destination.reviewCount} reviews)
              </span>
            </div>
          </div>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">{destination.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{destination.address}</span>
          </p>

          <p className="mt-5 leading-relaxed text-slate-700">{destination.description}</p>

          <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Estimated Cost</p>
              <p className="text-lg font-bold text-slate-900">~₹{destination.estimatedCost} / person</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Best Season</p>
              <p className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                <Calendar className="h-4 w-4 text-emerald-600" />
                {destination.bestSeason}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Entry Fee</p>
              <p className="text-sm font-semibold text-slate-900">
                {destination.entryFee?.amount ? `₹${destination.entryFee.amount}` : 'Free / None'}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({destination.entryFee?.isVerified ? 'Verified' : 'Estimated'})
                </span>
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <ShieldAlert className="h-4 w-4" />
              Safety & Travel Notes
            </h2>
            <p className="mt-1 text-sm text-amber-800">{destination.safetyInfo}</p>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Location & Route</h2>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <span>Open Directions</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <iframe
                title={`${destination.name} map`}
                src={osmEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
              />
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">Reviews</h2>
            {user && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.post('/reviews', { destinationId: destination._id, rating, comment });
                  setComment('');
                  const revRes = await api.get(`/reviews/destination/${destination._id}`);
                  setReviews(revRes.data.data || []);
                }}
                className="mt-3 flex flex-col gap-2 sm:flex-row"
              >
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} ★</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Post
                </button>
              </form>
            )}
            <div className="mt-4 space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="rounded-xl bg-slate-50 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{r.userId?.name}</span>
                      <span className="text-xs font-semibold text-amber-600">{r.rating} ★</span>
                    </div>
                    <p className="mt-1 text-slate-700">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
