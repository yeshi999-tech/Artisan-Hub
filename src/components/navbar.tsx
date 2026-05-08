import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useUser } from '../hooks/use-user';

export default function Navbar() {
  const { data: user, isLoading } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-indigo-600 text-white px-2 py-1 rounded-lg">A</span>
            <span className="text-xl font-bold text-gray-900 tracking-tight">ArtisanHub</span>
          </Link>

          {/* Dynamic Links */}
          {!isLoading && user && (
            <div className="hidden md:flex items-center space-x-8">
              {user.profile?.role === 'artisan' ? (
                <>
                  <Link to="/artisan-dashboard" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Dashboard</Link>
                  <Link to="/upload" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Add Product</Link>
                  <Link to="/my-orders" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Sales</Link>
                </>
              ) : (
                <>
                  <Link to="/marketplace" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Shop All</Link>
                  <Link to="/categories" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Categories</Link>
                  <Link to="/cart" className="text-sm font-medium text-gray-600 hover:text-indigo-600">My Cart</Link>
                </>
              )}
            </div>
          )}

          {/* User Actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-xs font-semibold bg-gray-100 px-2 py-1 rounded uppercase text-gray-500">
                  {user.profile?.role}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-md">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
