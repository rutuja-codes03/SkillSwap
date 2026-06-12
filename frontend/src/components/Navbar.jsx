import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          🔄 SkillSwap
        </Link>
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link to="/dashboard" className="hover:text-indigo-200">Dashboard</Link>
            <Link to="/browse" className="hover:text-indigo-200">Browse</Link>
            <Link to="/requests" className="hover:text-indigo-200">Requests</Link>
            <Link to="/sessions" className="hover:text-indigo-200">Sessions</Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="hover:text-indigo-200">Admin</Link>
            )}
            <Link to="/profile" className="hover:text-indigo-200 font-semibold">{user.name}</Link>
            <button
              onClick={handleLogout}
              className="bg-white text-indigo-600 px-3 py-1 rounded font-semibold hover:bg-indigo-50"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-3 text-sm">
            <Link to="/login" className="hover:text-indigo-200">Login</Link>
            <Link to="/register" className="bg-white text-indigo-600 px-3 py-1 rounded font-semibold hover:bg-indigo-50">
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
