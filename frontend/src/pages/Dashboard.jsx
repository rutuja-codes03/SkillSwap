import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMatchesAPI } from '../api/userAPI';
import { getReceivedRequestsAPI } from '../api/requestAPI';
import { getSessionsAPI } from '../api/sessionAPI';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ matches: 0, pending: 0, upcoming: 0, past: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [matchesRes, requestsRes, sessionsRes] = await Promise.all([
          getMatchesAPI(),
          getReceivedRequestsAPI(),
          getSessionsAPI(),
        ]);
        const pending = requestsRes.data.filter((r) => r.status === 'pending').length;
        const upcoming = sessionsRes.data.filter((s) => s.status === 'scheduled').length;
        const past = sessionsRes.data.filter((s) => s.status === 'completed').length;
        setStats({ matches: matchesRes.data.length, pending, upcoming, past });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Skill Matches', value: stats.matches, link: '/browse', color: 'bg-indigo-500', emoji: '🤝' },
    { label: 'Pending Requests', value: stats.pending, link: '/requests', color: 'bg-yellow-500', emoji: '📨' },
    { label: 'Upcoming Sessions', value: stats.upcoming, link: '/sessions', color: 'bg-green-500', emoji: '📅' },
    { label: 'Completed Sessions', value: stats.past, link: '/sessions', color: 'bg-purple-500', emoji: '✅' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">
        Welcome back, {user?.name?.split(' ')[0]}! 👋
      </h1>
      <p className="text-gray-500 mb-8">Here's a snapshot of your SkillSwap activity.</p>

      {loading ? (
        <p className="text-gray-400">Loading stats...</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {cards.map((c) => (
            <Link to={c.link} key={c.label}>
              <div className={`${c.color} text-white rounded-xl p-5 hover:opacity-90 transition-opacity`}>
                <div className="text-3xl mb-2">{c.emoji}</div>
                <div className="text-3xl font-bold">{c.value}</div>
                <div className="text-sm opacity-90 mt-1">{c.label}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold text-gray-700 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/browse" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">Browse Matches</Link>
          <Link to="/profile" className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">Edit Profile</Link>
          <Link to="/requests" className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">View Requests</Link>
          <Link to="/sessions" className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">My Sessions</Link>
        </div>
      </div>

      {!user?.canTeach?.length && !user?.wantToLearn?.length && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
          ⚠️ Your profile is incomplete! <Link to="/profile" className="font-semibold underline">Add your skills</Link> to start matching with others.
        </div>
      )}
    </div>
  );
};

export default Dashboard;
