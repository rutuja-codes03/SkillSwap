import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getUserByIdAPI } from '../api/userAPI';
import { getUserReviewsAPI } from '../api/reviewAPI';
import { sendRequestAPI } from '../api/requestAPI';
import { useAuth } from '../context/AuthContext';
import SkillTag from '../components/SkillTag';
import StarRating from '../components/StarRating';

const PublicProfile = () => {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [reqForm, setReqForm] = useState({ skillOffered: '', skillWanted: '', message: '' });
  const [sending, setSending] = useState(false);
  const [reqMsg, setReqMsg] = useState('');

  useEffect(() => {
    getUserByIdAPI(id).then((r) => setProfile(r.data)).catch(console.error);
    getUserReviewsAPI(id).then((r) => setReviews(r.data)).catch(console.error);
  }, [id]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await sendRequestAPI({ receiver: id, ...reqForm });
      setReqMsg('✅ Request sent successfully!');
      setShowModal(false);
    } catch (err) {
      setReqMsg('❌ ' + (err.response?.data?.message || 'Failed to send'));
    } finally {
      setSending(false);
    }
  };

  if (!profile) return <div className="text-center py-16 text-gray-400">Loading profile...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {reqMsg && (
        <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded mb-4 text-sm">{reqMsg}</div>
      )}

      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex items-start gap-4">
          <img
            src={profile.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=6366f1&color=fff&size=80`}
            alt={profile.name}
            className="w-20 h-20 rounded-full object-cover"
          />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-800">{profile.name}</h1>
            <p className="text-gray-500 text-sm">{profile.location || 'Location not set'}</p>
            <div className="flex items-center gap-2 mt-1">
              <StarRating value={Math.round(profile.avgRating)} readOnly />
              <span className="text-sm text-gray-500">{profile.avgRating?.toFixed(1) || '0.0'} ({reviews.length} reviews)</span>
            </div>
          </div>
          {me && me._id !== id && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700"
            >
              Send Swap Request
            </button>
          )}
        </div>
        {profile.bio && <p className="mt-4 text-gray-600 text-sm">{profile.bio}</p>}

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Can Teach</p>
            <div className="flex flex-wrap gap-2">
              {profile.canTeach?.length ? profile.canTeach.map((s, i) => <SkillTag key={s} skill={s} index={i} />) : <span className="text-sm text-gray-400">None listed</span>}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Wants to Learn</p>
            <div className="flex flex-wrap gap-2">
              {profile.wantToLearn?.length ? profile.wantToLearn.map((s, i) => <SkillTag key={s} skill={s} index={i + 3} />) : <span className="text-sm text-gray-400">None listed</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <h2 className="text-lg font-semibold text-gray-700 mb-3">Reviews ({reviews.length})</h2>
      {reviews.length === 0 ? (
        <p className="text-gray-400 text-sm">No reviews yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div key={r._id} className="bg-white rounded-xl shadow p-4">
              <div className="flex items-center gap-2 mb-1">
                <img
                  src={r.reviewer?.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(r.reviewer?.name || 'U')}&size=32&background=6366f1&color=fff`}
                  className="w-8 h-8 rounded-full"
                  alt=""
                />
                <span className="font-medium text-sm text-gray-700">{r.reviewer?.name}</span>
                <StarRating value={r.rating} readOnly />
              </div>
              {r.comment && <p className="text-sm text-gray-600 mt-1">{r.comment}</p>}
              <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}

      {/* Send Request Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Send Swap Request to {profile.name}</h2>
            <form onSubmit={handleSendRequest} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skill You'll Offer</label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={reqForm.skillOffered}
                  onChange={(e) => setReqForm({ ...reqForm, skillOffered: e.target.value })}
                >
                  <option value="">-- Select a skill --</option>
                  {me?.canTeach?.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Skill You Want to Learn</label>
                <select
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={reqForm.skillWanted}
                  onChange={(e) => setReqForm({ ...reqForm, skillWanted: e.target.value })}
                >
                  <option value="">-- Select a skill --</option>
                  {profile.canTeach?.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
                <textarea
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                  value={reqForm.message}
                  onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })}
                  placeholder="Say hello and explain what you'd like to swap..."
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={sending} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-60">
                  {sending ? 'Sending...' : 'Send Request'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicProfile;
