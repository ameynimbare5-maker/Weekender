import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, MapPin, Plus, Star } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const StaysPage = () => {
  const { user } = useAuth();
  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('resorts');
  const [maxBudget, setMaxBudget] = useState('');
  const [sortBy, setSortBy] = useState('price_asc');
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    category: 'resorts',
    address: '',
    estimatedCost: 1500,
    imageUrl: '',
    description: '',
  });

  const fetchStays = async () => {
    setLoading(true);
    try {
      const params = { category, sortBy };
      if (maxBudget !== '') params.maxBudget = maxBudget;
      const { data } = await api.get('/destinations', { params });
      setStays(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStays();
  }, [category, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <BedDouble className="h-6 w-6 text-emerald-600" />
            Affordable Resorts & Stays
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare budget-friendly resorts and lakeside camps. Prices shown are estimates.
          </p>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? 'Close Form' : 'Add Your Resort'}</span>
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setFormError('');
            try {
              await api.post('/destinations/stays', form);
              setShowForm(false);
              setCategory(form.category);
              setForm({ name: '', category: 'resorts', address: '', estimatedCost: 1500, imageUrl: '', description: '' });
              fetchStays();
            } catch (err) {
              setFormError(err.response?.data?.message || 'Could not add resort.');
            }
          }}
          className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2"
        >
          {formError && <p className="sm:col-span-2 text-sm text-red-600">{formError}</p>}
          <input
            type="text"
            placeholder="Resort / Homestay Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="resorts">Resort / Room</option>
            <option value="camping">Camping Site</option>
          </select>
          <input
            type="text"
            placeholder="Location / Nearby Landmark"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="number"
            min="0"
            placeholder="Price per night (₹)"
            value={form.estimatedCost}
            onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="url"
            placeholder="Photo URL (optional)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Short description of rooms & amenities"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Publish Stay
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="camping">Camping Sites</option>
          <option value="resorts">Resorts & Stays</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Max Budget (₹)"
          value={maxBudget}
          onChange={(e) => setMaxBudget(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>

        <button
          type="button"
          onClick={fetchStays}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Filter
        </button>
      </div>

      {loading ? (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        </div>
      ) : stays.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No stays found for this filter. Try switching between Camping Sites and Resorts.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stays.map((stay) => (
            <Link
              key={stay._id}
              to={`/destinations/${stay.slug}`}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-video w-full bg-slate-100">
                <img
                  src={stay.images?.[0] || 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80'}
                  alt={stay.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-emerald-700">
                  <span>{stay.category}</span>
                  <span className="flex items-center gap-1 text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {stay.avgRating?.toFixed(1) || 'New'}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900">{stay.name}</h2>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{stay.address}</span>
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="font-semibold text-slate-900">~₹{stay.estimatedCost} / night (Est.)</span>
                  <span className="text-xs font-medium text-emerald-700">View Details →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
