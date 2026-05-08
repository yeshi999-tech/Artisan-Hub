import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../hooks/use-user';

export default function Sidebar() {
  const { data: user } = useUser();
  const location = useLocation();

  const role = user?.profile?.role;

  // Define menu items based on role
  const getMenuItems = () => {
    if (role === 'admin') {
      return [
        { name: 'Admin Home', path: '/admin-dashboard', icon: '🏛️' },
        { name: 'User Manager', path: '/admin/user-management', icon: '👥' },
        { name: 'All Products', path: '/admin/all-product', icon: '📦' },
        // { name: 'Platform Sales', path: '/admin/sales', icon: '📈' },
      ];
    }

    if (role === 'artisan') {
      return [
        { name: 'Workshop Home', path: '/artisan-dashboard', icon: '🎨' },
        { name: 'My Products', path: '/my-products', icon: '📦' },
        { name: 'Add Product', path: '/add-product-form', icon: '➕' },
        // { name: 'My Sales', path: '/sales', icon: '💰' },
      ];
    }

    // Default to Client items
    return [
      { name: 'Marketplace', path: '/marketplace', icon: '🛍️' },
      { name: 'My Orders', path: '/orders', icon: '📜' },
      // { name: 'Wishlist', path: '/wishlist', icon: '❤️' },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">A</div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            ArtisanHub
          </span>
        </Link>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Menu
        </p>
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              location.pathname === item.path
                ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Role Badge at Bottom */}
      <div className="p-4 m-4 bg-gray-50 rounded-2xl border border-gray-100">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Active Role</p>
        <p className="text-sm font-bold text-gray-900 capitalize">{role || 'Guest'}</p>
      </div>
    </aside>
  );
}
