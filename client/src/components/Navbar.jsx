import { Link, useNavigate } from 'react-router-dom';
import { Compass, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-emerald-700">
          <Compass className="h-6 w-6" />
          <span>Weekender</span>
        </Link>

        <nav className="flex items-center gap-4">
          <Link to="/destinations" className="text-sm font-medium text-slate-700 hover:text-emerald-700">
            Explore
          </Link>
          <Link to="/stays" className="text-sm font-medium text-slate-700 hover:text-emerald-700">
            Stays
          </Link>
          <Link to="/planner" className="text-sm font-medium text-slate-700 hover:text-emerald-700">
            Trip Planner
          </Link>
          <Link to="/community" className="text-sm font-medium text-slate-700 hover:text-emerald-700">
            Community
          </Link>
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-sm font-medium text-amber-700 hover:text-amber-800">
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-emerald-700"
              >
                <User className="h-4 w-4" />
                <span>{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-emerald-700">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
