import { useState, useEffect } from 'react';
import { getMatchesAPI } from '../api/userAPI';
import UserCard from '../components/UserCard';

const Browse = () => {
  const [matches, setMatches] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMatchesAPI()
      .then((res) => {
        setMatches(res.data);
        setFiltered(res.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(matches);
    } else {
      const q = search.toLowerCase();
      setFiltered(
        matches.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.canTeach?.some((s) => s.toLowerCase().includes(q)) ||
            u.wantToLearn?.some((s) => s.toLowerCase().includes(q)) ||
            u.location?.toLowerCase().includes(q)
        )
      );
    }
  }, [search, matches]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Browse Matches</h1>
      <p className="text-gray-500 mb-6">People whose skills match what you want to learn — and vice versa.</p>

      <input
        type="text"
        placeholder="Search by name, skill, or location..."
        className="w-full border rounded-lg px-4 py-2 mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p className="text-gray-400">Finding your matches...</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-medium">No matches found</p>
          <p className="text-sm">Try updating your skills in your profile</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((user) => (
            <UserCard key={user._id} user={user} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Browse;
