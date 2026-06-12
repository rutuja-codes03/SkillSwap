import { useState, useEffect } from 'react';
import { getSessionsAPI, scheduleSessionAPI, completeSessionAPI } from '../api/sessionAPI';
import { submitReviewAPI } from '../api/reviewAPI';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

const Sessions = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('upcoming');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduleModal, setScheduleModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [schedForm, setSchedForm] = useState({ scheduledAt: '', platform: '', meetLink: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState('');

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const { data } = await getSessionsAPI();
      setSessions(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSessions(); }, []);

  const upcoming = sessions.filter((s) => s.status === 'scheduled');
  const past = sessions.filter((s) => s.status === 'completed' || s.status === 'cancelled');
  const list = tab === 'upcoming' ? upcoming : past;

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await scheduleSessionAPI(scheduleModal._id, schedForm);
      setMsg('✅ Session scheduled!');
      setScheduleModal(null);
      fetchSessions();
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Failed')); }
  };

  const handleComplete = async (sessionId) => {
    if (!window.confirm('Mark this session as completed?')) return;
    try {
      await completeSessionAPI(sessionId);
      fetchSessions();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    const session = reviewModal;
    const revieweeId = session.userA._id === user._id ? session.userB._id : session.userA._id;
    try {
      await submitReviewAPI({ sessionId: session._id, revieweeId, ...reviewForm });
      setMsg('✅ Review submitted!');
      setReviewModal(null);
    } catch (err) { setMsg('❌ ' + (err.response?.data?.message || 'Failed')); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Sessions</h1>

      {msg && <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded mb-4 text-sm">{msg}</div>}

      <div className="flex gap-2 mb-6">
        {['upcoming', 'past'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full text-sm font-semibold capitalize transition-colors ${tab === t ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}
          >
            {t} ({t === 'upcoming' ? upcoming.length : past.length})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400">Loading sessions...</p>
      ) : list.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📅</p>
          <p>No {tab} sessions</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((session) => {
            const other = session.userA._id === user?._id ? session.userB : session.userA;
            return (
              <div key={session._id} className="bg-white rounded-xl shadow p-5">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={other?.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || 'U')}&background=6366f1&color=fff&size=40`}
                    className="w-10 h-10 rounded-full"
                    alt=""
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{other?.name}</p>
                    <p className="text-xs text-gray-500">
                      {session.request?.skillOffered} ⇄ {session.request?.skillWanted}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${session.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : session.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {session.status}
                  </span>
                </div>

                {session.scheduledAt && (
                  <p className="text-sm text-gray-600 mb-1">📅 {new Date(session.scheduledAt).toLocaleString()}</p>
                )}
                {session.platform && <p className="text-sm text-gray-600 mb-1">💻 {session.platform}</p>}
                {session.meetLink && (
                  <a href={session.meetLink} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 hover:underline mb-2 block">
                    🔗 Join Meeting
                  </a>
                )}

                {session.status === 'scheduled' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => { setScheduleModal(session); setSchedForm({ scheduledAt: '', platform: '', meetLink: '' }); }} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700">
                      {session.scheduledAt ? 'Reschedule' : 'Schedule'}
                    </button>
                    <button onClick={() => handleComplete(session._id)} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700">
                      Mark Complete
                    </button>
                  </div>
                )}

                {session.status === 'completed' && (
                  <button onClick={() => { setReviewModal(session); setReviewForm({ rating: 5, comment: '' }); }} className="mt-3 w-full bg-yellow-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600">
                    ⭐ Leave Review
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Schedule Session</h2>
            <form onSubmit={handleSchedule} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                <input type="datetime-local" required className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={schedForm.scheduledAt} onChange={(e) => setSchedForm({ ...schedForm, scheduledAt: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                <select className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={schedForm.platform} onChange={(e) => setSchedForm({ ...schedForm, platform: e.target.value })}>
                  <option value="">-- Select Platform --</option>
                  <option>Zoom</option><option>Google Meet</option><option>In-person</option><option>Discord</option><option>Teams</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link (optional)</label>
                <input type="url" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={schedForm.meetLink} onChange={(e) => setSchedForm({ ...schedForm, meetLink: e.target.value })} placeholder="https://..." />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700">Save</button>
                <button type="button" onClick={() => setScheduleModal(null)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Leave a Review</h2>
            <form onSubmit={handleReview} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <StarRating value={reviewForm.rating} onChange={(v) => setReviewForm({ ...reviewForm, rating: v })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Comment (optional)</label>
                <textarea rows={3} maxLength={500} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                  value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Share your experience..." />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-yellow-500 text-white py-2 rounded-lg font-semibold hover:bg-yellow-600">Submit</button>
                <button type="button" onClick={() => setReviewModal(null)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sessions;
