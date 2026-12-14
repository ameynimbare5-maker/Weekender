import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, MapPin, Search, ShieldCheck, Sparkles, Star, Users } from 'lucide-react';
import { api } from '../services/api';

export const LandingPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api
      .get('/destinations?limit=3')
      .then((res) => setFeatured(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/destinations?q=${encodeURIComponent(query.trim())}` : '/destinations');
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 px-4 py-20 text-white sm:px-6">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-100">
            <Compass className="h-3.5 w-3.5" />
            Maharashtra’s Smart Weekend Travel &amp; Adventure Platform
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Plan Your Next Weekend Escape in Minutes
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-emerald-100">
            Discover forts, treks, waterfalls, and affordable resorts. Generate smart itineraries, calculate budgets, and join verified trekking groups.
          </p>

          <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Rajgad, Alibaug, Mulshi, Pune..."
                className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-500"
            >
              Explore Places
            </button>
          </form>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Featured Weekend Destinations</h2>
          <Link to="/destinations" className="text-sm font-semibold text-emerald-700 hover:underline">
            View all →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {featured.map((dest) => (
            <Link
              key={dest._id}
              to={`/destinations/${dest.slug}`}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full bg-slate-100">
                <img
                  src={dest.images?.[0] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'}
                  alt={dest.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-emerald-700">
                  <span>{dest.category.replace('_', ' ')}</span>
                  <span className="flex items-center gap-1 text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    {dest.avgRating?.toFixed(1) || 'New'}
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{dest.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{dest.address}</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How Weekender Works */}
      <section className="border-t border-slate-200 bg-white px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-bold text-slate-900">How Weekender Works</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              { icon: Sparkles, title: '1. Plan & Budget', desc: 'Pick a destination and generate a structured weekend itinerary with an editable cost breakdown.' },
              { icon: Users, title: '2. Join Trekking Groups', desc: 'Connect with verified organizers and chat in real time with approved group members.' },
              { icon: ShieldCheck, title: '3. Travel Safely', desc: 'Get verified safety notes, route maps, and affordable nearby stays.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-slate-200 p-6 text-center">
                <Icon className="mx-auto h-8 w-8 text-emerald-600" />
                <h3 className="mt-3 text-base font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Weekender • Smart Weekend Travel &amp; Adventure Platform
      </footer>
    </div>
  );
};
