import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useUser } from '../hooks/use-user';
import Modal from './modal';
import { useCartStore } from '../store/use-cart-store';

interface HeaderProps {
  onCartClick: () => void;
}

export default function Header({ onCartClick }: HeaderProps) {
  const { data: user } = useUser();
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLogoutModalOpen(false);
    navigate('/');
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">

      <div className="text-sm text-gray-500">
        Welcome back, <span className="font-semibold text-gray-900">
          {/* Fallback to 'Admin User' if profile hasn't loaded yet */}
          {user?.profile?.full_name || (user?.app_metadata?.role === 'admin' ? 'Administrator' : 'User')}
        </span>
      </div>

      <div className="flex items-center gap-6">

        {/* 4. Shopping Cart Button - Only visible for Clients */}
        {user?.profile?.role === 'client' && (
          <button
            onClick={onCartClick}
            className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors"
          >
            <span className="text-xl cursor-pointer">🛒</span>
            {cartItemCount > 0 && (
              <span className="absolute top-0 right-0 h-5 w-5 bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm animate-in zoom-in duration-200">
                {cartItemCount}
              </span>
            )}
          </button>
        )}

        <div className="flex items-center gap-3">
          {/* User Profile Button */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity group"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm border border-indigo-200 shadow-sm cursor-pointer">
              {user?.profile?.avatar_url ? (
                <img
                  src={user.profile.avatar_url}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{user?.profile?.full_name?.charAt(0).toUpperCase() || 'U'}</span>
              )}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-gray-900 leading-none">Edit Profile</p>
              <p className="text-[11px] text-gray-500 mt-1 capitalize">{user?.profile?.role}</p>
            </div>
          </button>

          <div className="h-6 w-px bg-gray-200 mx-2" />

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="text-sm font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      <Modal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Sign Out"
        confirmText="Logout"
        isDanger={true}
      >
        Are you sure you want to log out of your account? You will need to sign in again to access your dashboard.
      </Modal>
    </header>
  );
}
