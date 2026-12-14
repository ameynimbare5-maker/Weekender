import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Plus, Search, Star } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { estimateTravelCost, getDistanceKm } from '../utils/distance';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'trekking', label: 'Trekking' },
  { value: 'forts', label: 'Forts' },
  { value: 'waterfalls', label: 'Waterfalls' },
  { value: 'beaches', label: 'Beaches' },
  { value: 'camping', label: 'Camping' },
  { value: 'hill_stations', label: 'Hill Stations' },
  { value: 'resorts', label: 'Resorts' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'family', label: 'Family' },
];

export const DestinationsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDest, setNewDest] = useState({
    name: '',
    category: 'trekking',
    address: '',
    estimatedCost: 1000,
    difficulty: 'moderate',
    imageUrl: '',
    description: '',
  });
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    difficulty: '',
    suitableFor: '',
    maxBudget: '',
    lat: '',
    lng: '',
  });

  const fetchDestinations = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([key, val]) => {
        if (val !== '') params[key] = val;
      });
      const { data } = await api.get('/destinations', { params });
      setDestinations(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load destinations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const updated = {
          ...filters,
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        };
        setFilters(updated);
        fetchDestinations(updated);
      },
      () => setError('Location permission denied. You can still filter manually.')
    );
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchDestinations();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Discover Weekend Destinations</h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore forts, treks, waterfalls, beaches, and camping spots across Maharashtra.
          </p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              <span>{showAddForm ? 'Close' : 'Add Destination'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleUseLocation}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
          >
            <Navigation className="h-4 w-4" />
            <span>Near Me</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            try {
              const slug = `${newDest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
              await api.post('/destinations', {
                name: newDest.name,
                slug,
                category: newDest.category,
                address: newDest.address,
                estimatedCost: Number(newDest.estimatedCost),
                difficulty: newDest.difficulty,
                images: newDest.imageUrl ? [newDest.imageUrl] : [],
                description: newDest.description,
                coordinates: [73.8567, 18.5204],
                suitableFor: ['family', 'friends', 'solo'],
              });
              setShowAddForm(false);
              setNewDest({ name: '', category: 'trekking', address: '', estimatedCost: 1000, difficulty: 'moderate', imageUrl: '', description: '' });
              fetchDestinations();
            } catch (err) {
              setError(err.response?.data?.message || 'Failed to add destination.');
            }
          }}
          className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2"
        >
          <input
            type="text"
            placeholder="Destination Name"
            value={newDest.name}
            onChange={(e) => setNewDest({ ...newDest, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <select
            value={newDest.category}
            onChange={(e) => setNewDest({ ...newDest, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {CATEGORIES.filter((c) => c.value !== '').map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Address / District"
            value={newDest.address}
            onChange={(e) => setNewDest({ ...newDest, address: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="0"
              placeholder="Est. Cost (₹)"
              value={newDest.estimatedCost}
              onChange={(e) => setNewDest({ ...newDest, estimatedCost: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <select
              value={newDest.difficulty}
              onChange={(e) => setNewDest({ ...newDest, difficulty: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="none">None</option>
              <option value="easy">Easy</option>
              <option value="moderate">Moderate</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <input
            type="url"
            placeholder="Photo URL (optional)"
            value={newDest.imageUrl}
            onChange={(e) => setNewDest({ ...newDest, imageUrl: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Short description"
            value={newDest.description}
            onChange={(e) => setNewDest({ ...newDest, description: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Publish Destination
            </button>
          </div>
        </form>
      )}

      <form
        onSubmit={handleFilterSubmit}
        className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Rajgad, Alibaug, Pune..."
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={filters.difficulty}
          onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          <option value="">Any Difficulty</option>
          <option value="easy">Easy</option>
          <option value="moderate">Moderate</option>
          <option value="hard">Hard</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Max Budget (₹)"
          value={filters.maxBudget}
          onChange={(e) => setFilters({ ...filters, maxBudget: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />

        <button
          type="submit"
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Apply Filters
        </button>
      </form>

      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        </div>
      ) : destinations.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No destinations matched your filters. Try clearing filters or seeding the database.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => {
            const [destLng, destLat] = dest.location?.coordinates || [73.8567, 18.5204];
            const baseLat = filters.lat ? Number(filters.lat) : 19.076;
            const baseLng = filters.lng ? Number(filters.lng) : 72.8777;
            const distKm = getDistanceKm(baseLat, baseLng, destLat, destLng);
            const travelCost = estimateTravelCost(distKm);

            return (
              <div
                key={dest._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <Link to={`/destinations/${dest.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={dest.images?.[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'}
                    alt={dest.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-emerald-700 shadow-sm">
                    {dest.category.replace('_', ' ')}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between">
                    <Link to={`/destinations/${dest.slug}`} className="text-lg font-semibold text-slate-900 hover:text-emerald-700">
                      {dest.name}
                    </Link>
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500" />
                      {dest.avgRating?.toFixed(1) || 'New'}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{dest.address}</span>
                  </p>
                  <div className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Est. travel ({distKm} km):</span>
                      <span className="font-semibold text-slate-900">~₹{travelCost}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span>Est. trip budget:</span>
                      <span className="font-bold text-emerald-700">~₹{dest.estimatedCost}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/planner?destinationId=${dest._id}`)}
                    className="mt-4 w-full rounded-lg bg-amber-400 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-500"
                  >
                    Apply &amp; Plan Trip
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
