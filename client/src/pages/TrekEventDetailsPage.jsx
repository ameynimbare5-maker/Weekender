import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, MapPin, Users, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { GroupChatPanel } from '../components/GroupChatPanel';

export const TrekEventDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetails = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/trek-events/${id}`);
      setDetails(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load event.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [id]);

  const handleJoin = async () => {
    try {
      await api.post(`/trek-events/${id}/join`);
      loadDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit join request.');
    }
  };

  const handleLeave = async () => {
    try {
      await api.post(`/trek-events/${id}/leave`);
      loadDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not leave group.');
    }
  };

  const handleManageMember = async (userId, status) => {
    try {
      await api.patch(`/trek-events/${id}/members/${userId}`, { status });
      loadDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!details) {
    return <div className="p-8 text-center text-red-600">{error || 'Event not found'}</div>;
  }

  const { event, approvedMembers, pendingRequests, myMembership } = details;
  const isOrganizer = user?.id === event.organizerId?._id;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link to="/community" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700">
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Community</span>
      </Link>

      {error && <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">
            {event.difficulty} • {event.status}
          </span>
          <span className="text-sm font-semibold text-slate-900">~₹{event.estimatedCostPerPerson} / person</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">{event.title}</h1>
        <p className="mt-1 text-xs text-slate-500">Organized by {event.organizerId?.name}</p>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600" />
            <span>{event.destinationId?.name} • Meeting Point: {event.meetingPoint}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-600" />
            <span>Departure: {new Date(event.departureDateTime).toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-600" />
            <span>{approvedMembers.length} / {event.maxParticipants} confirmed participants</span>
          </p>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-700">{event.description}</p>

        {!isOrganizer && (
          <div className="mt-6">
            {!myMembership || myMembership.status === 'left' || myMembership.status === 'rejected' ? (
              <button
                type="button"
                onClick={handleJoin}
                disabled={event.status !== 'open'}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {event.status === 'open' ? 'Request to Join Group' : 'Group Full'}
              </button>
            ) : myMembership.status === 'pending' ? (
              <span className="inline-block rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800">
                Join Request Pending Approval
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLeave}
                className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                Leave Group
              </button>
            )}
          </div>
        )}

        {isOrganizer && pendingRequests.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-semibold text-slate-900">Pending Join Requests</h2>
            <div className="mt-3 space-y-2">
              {pendingRequests.map((req) => (
                <div key={req._id} className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                  <span>{req.userId?.name} {req.userId?.city ? `(${req.userId.city})` : ''}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleManageMember(req.userId._id, 'approved')}
                      className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleManageMember(req.userId._id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h2 className="text-sm font-semibold text-slate-900">Confirmed Participants</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {approvedMembers.map((m) => (
              <span key={m._id} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {m.userId?.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {(isOrganizer || myMembership?.status === 'approved') && <GroupChatPanel eventId={id} />}
    </div>
  );
};
