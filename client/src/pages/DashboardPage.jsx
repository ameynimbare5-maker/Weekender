import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Heart, MapPin, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const DashboardPage = () => {
  const { user, refreshUser } = useAuth();
  const [favourites, setFavourites] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    city: user?.city || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadFavs = async () => {
      try {
        const [favRes, bookRes] = await Promise.all([api.get('/favourites'), api.get('/bookings/me')]);
        setFavourites(favRes.data.data || []);
        setBookings(bookRes.data.data || []);
      } catch {
        // Ignore
      }
    };
    loadFavs();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await api.patch('/users/me', profile);
      await refreshUser();
      setMessage('Profile updated successfully.');
    } catch {
      setMessage('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Role: <span className="font-medium capitalize text-emerald-700">{user?.role}</span>
          {user?.city ? ` • ${user.city}` : ''}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Saved Favourites */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Heart className="h-5 w-5 text-rose-500" />
            Saved Destinations
          </h2>
          {favourites.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No saved destinations yet. Explore places and click &ldquo;Save&rdquo; to bookmark them here.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {favourites.map((f) => (
                <Link
                  key={f._id}
                  to={`/destinations/${f.destinationId?.slug}`}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 hover:bg-slate-100"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{f.destinationId?.name}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3" />
                      {f.destinationId?.address}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-700">~₹{f.destinationId?.estimatedCost}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Profile Settings */}
        <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <User className="h-5 w-5 text-emerald-600" />
            Profile Settings
          </h2>

          {message && <p className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-800">{message}</p>}

          <div className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">City</label>
              <input
                type="text"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Bio</label>
              <textarea
                rows="3"
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="Tell fellow trekkers about your travel interests..."
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* My Room Bookings */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <BedDouble className="h-5 w-5 text-emerald-600" />
          My Room Bookings
        </h2>
        {bookings.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No room bookings yet. Visit Stays to book a resort or camp.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => (
              <div key={b._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{b.destinationId?.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()} • {b.rooms} room(s), {b.guests} guest(s)
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-emerald-700">₹{b.totalPrice}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                    {b.status}
                  </span>
                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.patch(`/bookings/${b._id}/cancel`);
                        setBookings((prev) => prev.map((item) => (item._id === b._id ? { ...item, status: 'cancelled' } : item)));
                      }}
                      className="rounded border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
