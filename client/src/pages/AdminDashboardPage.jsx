import { useEffect, useState } from 'react';
import { MapPin, MessageSquare, ShieldCheck, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';

export const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, destRes, revRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/admin/destinations'),
        api.get('/admin/reviews'),
      ]);
      setAnalytics(statsRes.data.data);
      setUsers(usersRes.data.data || []);
      setDestinations(destRes.data.data || []);
      setReviews(revRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleBlock = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/block`);
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleDeleteDestination = async (id) => {
    try {
      await api.delete(`/admin/destinations/${id}`);
      loadAdminData();
    } catch {
      setError('Failed to delete destination.');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      await api.delete(`/admin/reviews/${id}`);
      loadAdminData();
    } catch {
      setError('Failed to delete review.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
        <ShieldCheck className="h-6 w-6 text-emerald-600" />
        Admin Dashboard
      </h1>

      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {analytics && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['Total Users', analytics.totalUsers],
            ['Destinations', analytics.totalDestinations],
            ['Trek Events', analytics.totalEvents],
            ['Saved Trips', analytics.totalTrips],
          ].map(([label, val]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Users */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Users className="h-5 w-5 text-emerald-600" />
          Registered Users
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="py-3 text-slate-600">{u.email}</td>
                  <td className="py-3 capitalize text-slate-600">{u.role}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isBlocked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleToggleBlock(u._id)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Destinations & Stays */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <MapPin className="h-5 w-5 text-emerald-600" />
          Destinations &amp; Stays ({destinations.length})
        </h2>
        <div className="mt-4 space-y-2">
          {destinations.map((d) => (
            <div key={d._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
              <div>
                <span className="font-semibold text-slate-900">{d.name}</span>
                <span className="ml-2 text-xs uppercase text-emerald-700">{d.category}</span>
                <p className="text-xs text-slate-500">{d.address} • ~₹{d.estimatedCost}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteDestination(d._id)}
                className="text-slate-400 hover:text-red-600"
                title="Delete destination"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews Moderation */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <MessageSquare className="h-5 w-5 text-emerald-600" />
          Reviews Moderation ({reviews.length})
        </h2>
        <div className="mt-4 space-y-2">
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">No reviews to moderate.</p>
          ) : (
            reviews.map((r) => (
              <div key={r._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
                <div>
                  <span className="font-semibold text-slate-900">{r.userId?.name}</span>
                  <span className="mx-1.5 text-slate-400">•</span>
                  <span className="text-xs font-medium text-emerald-700">{r.destinationId?.name}</span>
                  <span className="ml-2 text-xs text-amber-600">{r.rating} ★</span>
                  <p className="mt-0.5 text-xs text-slate-600">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(r._id)}
                  className="text-slate-400 hover:text-red-600"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
