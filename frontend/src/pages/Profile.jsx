import { useState, useEffect } from 'react';
import { updateProfileAPI } from '../api/userAPI';
import { useAuth } from '../context/AuthContext';
import SkillTag from '../components/SkillTag';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    bio: '', profilePic: '', location: '', canTeach: [], wantToLearn: [],
  });
  const [teachInput, setTeachInput] = useState('');
  const [learnInput, setLearnInput] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        bio: user.bio || '',
        profilePic: user.profilePic || '',
        location: user.location || '',
        canTeach: user.canTeach || [],
        wantToLearn: user.wantToLearn || [],
      });
    }
  }, [user]);

  const addSkill = (type) => {
    const val = type === 'teach' ? teachInput.trim() : learnInput.trim();
    if (!val) return;
    const key = type === 'teach' ? 'canTeach' : 'wantToLearn';
    if (!form[key].includes(val)) setForm({ ...form, [key]: [...form[key], val] });
    type === 'teach' ? setTeachInput('') : setLearnInput('');
  };

  const removeSkill = (type, skill) => {
    const key = type === 'teach' ? 'canTeach' : 'wantToLearn';
    setForm({ ...form, [key]: form[key].filter((s) => s !== skill) });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setSaving(true);
    try {
      const { data } = await updateProfileAPI(form);
      setUser(data);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>

      {success && <div className="bg-green-50 text-green-700 px-4 py-2 rounded mb-4 text-sm">{success}</div>}
      {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded mb-4 text-sm">{error}</div>}

      <form onSubmit={handleSave} className="bg-white rounded-xl shadow p-6 flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <img
            src={form.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=80`}
            alt="Profile"
            className="w-16 h-16 rounded-full object-cover"
          />
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Profile Picture URL</label>
            <input
              type="url"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={form.profilePic}
              onChange={(e) => setForm({ ...form, profilePic: e.target.value })}
              placeholder="https://example.com/photo.jpg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            maxLength={300}
            rows={3}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell others about yourself..."
          />
          <p className="text-xs text-gray-400 text-right">{form.bio.length}/300</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="City, Country"
          />
        </div>

        {/* Can Teach */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Skills I Can Teach</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={teachInput}
              onChange={(e) => setTeachInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('teach'))}
              placeholder="e.g. React, Guitar, Spanish..."
            />
            <button type="button" onClick={() => addSkill('teach')} className="bg-indigo-600 text-white px-4 rounded-lg text-sm font-medium hover:bg-indigo-700">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.canTeach.map((s, i) => (
              <span key={s} className="flex items-center gap-1">
                <SkillTag skill={s} index={i} />
                <button type="button" onClick={() => removeSkill('teach', s)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
              </span>
            ))}
          </div>
        </div>

        {/* Want to Learn */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Skills I Want to Learn</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              value={learnInput}
              onChange={(e) => setLearnInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('learn'))}
              placeholder="e.g. Python, Drawing, Cooking..."
            />
            <button type="button" onClick={() => addSkill('learn')} className="bg-green-600 text-white px-4 rounded-lg text-sm font-medium hover:bg-green-700">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.wantToLearn.map((s, i) => (
              <span key={s} className="flex items-center gap-1">
                <SkillTag skill={s} index={i + 3} />
                <button type="button" onClick={() => removeSkill('learn', s)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
              </span>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default Profile;
