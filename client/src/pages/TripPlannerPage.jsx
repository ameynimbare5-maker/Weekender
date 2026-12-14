import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calculator, Calendar, Clock, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export const TripPlannerPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('destinationId');
  const [destinations, setDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    destinationId: '',
    startLocation: 'Pune',
    travelDate: new Date().toISOString().split('T')[0],
    travellersCount: 2,
    durationDays: 2,
    travelMethod: 'car',
  });

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [destRes, tripsRes] = await Promise.all([api.get('/destinations'), api.get('/trips')]);
        const destList = destRes.data.data || [];
        setDestinations(destList);
        if (destList.length > 0) {
          setForm((prev) => ({ ...prev, destinationId: preselectedId || destList[0]._id }));
        }
        const tripList = tripsRes.data.data || [];
        setTrips(tripList);
        if (tripList.length > 0) {
          setActiveTrip(tripList[0]);
          setBudget(tripList[0].budgetBreakdown);
        }
      } catch (err) {
        setError('Unable to load planner data.');
      }
    };
    loadInitial();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/trips/generate', form);
      const created = data.data;
      setTrips((prev) => [created, ...prev]);
      setActiveTrip(created);
      setBudget(created.budgetBreakdown);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate itinerary.');
    } finally {
      setLoading(false);
    }
  };

  const handleBudgetChange = (field, value) => {
    const num = Math.max(0, Number(value) || 0);
    setBudget((prev) => {
      const next = { ...prev, [field]: num };
      next.totalPerPerson =
        next.transport + next.food + next.entryTickets + next.accommodation + next.other;
      return next;
    });
  };

  const handleSaveBudget = async () => {
    if (!activeTrip || !budget) return;
    setSavingBudget(true);
    try {
      const { data } = await api.patch(`/trips/${activeTrip._id}/budget`, {
        budgetBreakdown: {
          transport: budget.transport,
          food: budget.food,
          entryTickets: budget.entryTickets,
          accommodation: budget.accommodation,
          other: budget.other,
        },
      });
      setActiveTrip(data.data);
      setTrips((prev) => prev.map((t) => (t._id === data.data._id ? data.data : t)));
    } catch {
      setError('Failed to save budget.');
    } finally {
      setSavingBudget(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    try {
      await api.delete(`/trips/${tripId}`);
      const remaining = trips.filter((t) => t._id !== tripId);
      setTrips(remaining);
      if (activeTrip?._id === tripId) {
        setActiveTrip(remaining[0] || null);
        setBudget(remaining[0]?.budgetBreakdown || null);
      }
    } catch {
      setError('Failed to delete trip.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">AI Weekend Trip Planner & Budget Calculator</h1>
      <p className="mt-1 text-sm text-slate-600">
        Generate a structured weekend itinerary and customize your estimated trip expenses.
      </p>

      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Generator Form & Saved Trips */}
        <div className="space-y-6">
          <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              Plan New Trip
            </h2>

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
              <label className="block text-xs font-medium text-slate-700">Starting City</label>
              <input
                type="text"
                value={form.startLocation}
                onChange={(e) => setForm({ ...form, startLocation: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Travel Date</label>
                <input
                  type="date"
                  value={form.travelDate}
                  onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Duration (Days)</label>
                <select
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value={1}>1 Day</option>
                  <option value={2}>2 Days (Weekend)</option>
                  <option value={3}>3 Days</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Travellers</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={form.travellersCount}
                  onChange={(e) => setForm({ ...form, travellersCount: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Travel Method</label>
                <select
                  value={form.travelMethod}
                  onChange={(e) => setForm({ ...form, travelMethod: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="bus">Bus</option>
                  <option value="train">Train</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !form.destinationId}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading ? 'Generating...' : 'Generate Itinerary'}
            </button>
          </form>

          {trips.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Saved Trips</h3>
              <div className="mt-3 space-y-2">
                {trips.map((t) => (
                  <div
                    key={t._id}
                    className={`flex items-center justify-between rounded-lg border p-2.5 text-sm ${
                      activeTrip?._id === t._id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTrip(t);
                        setBudget(t.budgetBreakdown);
                      }}
                      className="text-left font-medium text-slate-800 hover:text-emerald-700"
                    >
                      {t.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(t._id)}
                      className="text-slate-400 hover:text-red-600"
                      title="Delete trip"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Active Itinerary & Budget Calculator */}
        <div className="space-y-6 lg:col-span-2">
          {!activeTrip ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
              Select a destination and click <strong>Generate Itinerary</strong> to see your weekend plan.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{activeTrip.title}</h2>
                    <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>From {activeTrip.startLocation} • {activeTrip.travellersCount} travellers • {activeTrip.travelMethod}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {activeTrip.itinerary.map((item, idx) => (
                    <div key={idx} className="flex gap-3 rounded-xl bg-slate-50 p-3">
                      <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Day {item.day} • {item.time}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{item.activity}</p>
                        {item.notes && <p className="text-xs text-slate-500">{item.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {budget && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                      <Calculator className="h-5 w-5 text-emerald-600" />
                      Budget Calculator (Per Person — Estimated)
                    </h3>
                    <button
                      type="button"
                      onClick={handleSaveBudget}
                      disabled={savingBudget}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {savingBudget ? 'Saving...' : 'Save Budget'}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
                    {[
                      ['transport', 'Transport (₹)'],
                      ['food', 'Food (₹)'],
                      ['entryTickets', 'Entry (₹)'],
                      ['accommodation', 'Stay (₹)'],
                      ['other', 'Other (₹)'],
                    ].map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-xs text-slate-500">{label}</label>
                        <input
                          type="number"
                          min="0"
                          value={budget[key]}
                          onChange={(e) => handleBudgetChange(key, e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-medium"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between rounded-xl bg-emerald-50 p-4">
                    <span className="text-sm font-medium text-emerald-900">
                      Total Per Person: <strong className="text-lg">₹{budget.totalPerPerson}</strong>
                    </span>
                    <span className="text-sm font-medium text-emerald-900">
                      Group Total ({activeTrip.travellersCount}):{' '}
                      <strong className="text-lg">₹{budget.totalPerPerson * activeTrip.travellersCount}</strong>
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
