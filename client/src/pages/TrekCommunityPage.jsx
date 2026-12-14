import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Plus, Users } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const TrekCommunityPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    destinationId: '',
    title: '',
    description: '',
    meetingPoint: '',
    departureDateTime: '',
    difficulty: 'moderate',
    maxParticipants: 15,
    estimatedCostPerPerson: 900,
    organizerType: 'community',
    agencyName: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [evRes, destRes] = await Promise.all([api.get('/trek-events'), api.get('/destinations')]);
      setEvents(evRes.data.data || []);
      const destList = destRes.data.data || [];
      setDestinations(destList);
      if (destList.length > 0 && !form.destinationId) {
        setForm((prev) => ({ ...prev, destinationId: destList[0]._id }));
      }
    } catch {
      setError('Failed to load trekking events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/trek-events', form);
      setShowForm(false);
      setForm({ ...form, title: '', description: '', meetingPoint: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trekking Community</h1>
          <p className="mt-1 text-sm text-slate-600">Join upcoming weekend treks or organize your own group.</p>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>{showForm ? 'Close Form' : 'Create Trek Event'}</span>
          </button>
        )}
      </div>

      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Destination</label>
            <select
              value={form.destinationId}
              onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            >
              {destinations.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Event Title</label>
            <input
              type="text"
              placeholder="e.g., Sunday Sunrise Trek to Rajgad"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Meeting Point</label>
            <input
              type="text"
              placeholder="e.g., Swargate Bus Stand, Pune"
              value={form.meetingPoint}
              onChange={(e) => setForm({ ...form, meetingPoint: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Departure Date & Time</label>
            <input
              type="datetime-local"
              value={form.departureDateTime}
              onChange={(e) => setForm({ ...form, departureDateTime: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
              >
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Max Size</label>
              <input
                type="number"
                min="2"
                max="100"
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Est. Cost (₹)</label>
              <input
                type="number"
                min="0"
                value={form.estimatedCostPerPerson}
                onChange={(e) => setForm({ ...form, estimatedCostPerPerson: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Description</label>
            <input
              type="text"
              placeholder="Brief plan, pace, and what to carry"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Hosted As</label>
            <select
              value={form.organizerType}
              onChange={(e) => setForm({ ...form, organizerType: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="community">Community Trek</option>
              <option value="agency">Travel Agency Package</option>
            </select>
          </div>
          {form.organizerType === 'agency' && (
            <div>
              <label className="block text-xs font-medium text-slate-700">Agency Name</label>
              <input
                type="text"
                placeholder="e.g., Sahyadri Adventures"
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Publish Trek Event
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        </div>
      ) : events.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No upcoming trekking events yet. Create the first one!
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <Link
              key={ev._id}
              to={`/community/${ev._id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase text-emerald-700">
                <span>
                  {ev.difficulty}
                  {ev.organizerType === 'agency' ? ` • Agency: ${ev.agencyName || 'Verified'}` : ''}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">{ev.status}</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900">{ev.title}</h2>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                <span>{ev.destinationId?.name} • Meet: {ev.meetingPoint}</span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>{new Date(ev.departureDateTime).toLocaleString()}</span>
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                <span className="font-semibold text-slate-900">~₹{ev.estimatedCostPerPerson}</span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Users className="h-3.5 w-3.5" />
                  Max {ev.maxParticipants}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
