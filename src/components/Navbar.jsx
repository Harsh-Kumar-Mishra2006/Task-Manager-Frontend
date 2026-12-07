// components/Navbar.jsx
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { FaTasks, FaUserCircle } from 'react-icons/fa'; // Import icons

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out');
      navigate('/login');
    } catch {
      toast.error('Logout failed');
    }
  };

  // Helper for active link styling
  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-2 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
    }`;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-blue-600 flex items-center gap-2">
          <span className="bg-blue-600 text-white p-1.5 rounded-lg">
            <FaTasks className="text-sm" />
          </span>
          TaskManager
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-6">
          {isAuthenticated ? (
            <>
              {/* Main Links */}
              <div className="hidden md:flex items-center gap-6">
                <NavLink to="/tasks" className={navLinkClasses}>
                  Tasks
                </NavLink>
                <NavLink to="/chat" className={navLinkClasses}>
                  Chat
                </NavLink>
                <NavLink to="/profile" className={navLinkClasses}>
                  Profile
                </NavLink>

              </div>

              {/* User Section */}
              <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                <div className="hidden sm:flex items-center gap-2">
                  <FaUserCircle className="text-2xl text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">
                    {user?.name || user?.email}
                  </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            /* Auth Buttons */
            <div className="flex items-center gap-3">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                    isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600'
                  }`
                }
              >
                Login
              </NavLink>
              <Link
                to="/signup"
                className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}