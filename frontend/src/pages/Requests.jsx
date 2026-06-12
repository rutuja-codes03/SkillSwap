import { useState, useEffect } from 'react';
import { getSentRequestsAPI, getReceivedRequestsAPI, acceptRequestAPI, rejectRequestAPI } from '../api/requestAPI';
import SkillTag from '../components/SkillTag';

const statusBadge = (status) => {
  const map = { pending: 'bg-yellow-100 text-yellow-700', accepted: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-600' };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${map[status]}`}>{status}</span>;
};

const Requests = () => {
  const [tab, setTab] = useState('received');
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([getSentRequestsAPI(), getReceivedRequestsAPI()]);
      setSent(s.data);
      setReceived(r.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAccept = async (id) => {
    try {
      await acceptRequestAPI(id);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const handleReject = async (id) => {
    try {
      await rejectRequestAPI(id);
      fetchAll();
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const list = tab === 'sent' ? sent : received;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Swap Requests</h1>

      <div className="flex gap-2 mb-6">
        {['received', 'sent'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full text-sm font-semibold capitalize transition-colors ${tab === t ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}
          >
            {t} {t === 'sent' ? `(${sent.length})` : `(${received.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : list.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p>No {tab} requests</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((req) => {
            const other = tab === 'sent' ? req.receiver : req.sender;
            return (
              <div key={req._id} className="bg-white rounded-xl shadow p-5">
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={other?.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || 'U')}&background=6366f1&color=fff&size=40`}
                    className="w-10 h-10 rounded-full"
                    alt=""
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800">{other?.name}</p>
                    <p className="text-xs text-gray-500">{new Date(req.createdAt).toLocaleDateString()}</p>
                  </div>
                  {statusBadge(req.status)}
                </div>

                <div className="flex gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Offering</p>
                    <SkillTag skill={req.skillOffered} index={0} />
                  </div>
                  <div className="text-gray-300 self-center">⇄</div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Wanting</p>
                    <SkillTag skill={req.skillWanted} index={3} />
                  </div>
                </div>

                {req.message && <p className="text-sm text-gray-600 italic mb-3">"{req.message}"</p>}

                {tab === 'received' && req.status === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAccept(req._id)} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700">Accept</button>
                    <button onClick={() => handleReject(req._id)} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-red-600">Reject</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Requests;
