import { Link } from 'react-router-dom';
import SkillTag from './SkillTag';
import StarRating from './StarRating';

const UserCard = ({ user }) => {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <img
          src={user.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`}
          alt={user.name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div>
          <h3 className="font-semibold text-gray-800">{user.name}</h3>
          <p className="text-xs text-gray-500">{user.location || 'Location not set'}</p>
        </div>
        <div className="ml-auto">
          <StarRating value={Math.round(user.avgRating)} readOnly />
          <p className="text-xs text-center text-gray-500">{user.avgRating?.toFixed(1) || '0.0'}</p>
        </div>
      </div>

      {user.bio && <p className="text-sm text-gray-600 line-clamp-2">{user.bio}</p>}

      <div>
        <p className="text-xs font-semibold text-gray-500 mb-1">Can Teach</p>
        <div className="flex flex-wrap gap-1">
          {user.canTeach?.length ? user.canTeach.map((s, i) => <SkillTag key={s} skill={s} index={i} />) : <span className="text-xs text-gray-400">None listed</span>}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 mb-1">Wants to Learn</p>
        <div className="flex flex-wrap gap-1">
          {user.wantToLearn?.length ? user.wantToLearn.map((s, i) => <SkillTag key={s} skill={s} index={i + 3} />) : <span className="text-xs text-gray-400">None listed</span>}
        </div>
      </div>

      <Link
        to={`/profile/${user._id}`}
        className="mt-auto text-center bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors"
      >
        View Profile
      </Link>
    </div>
  );
};

export default UserCard;
