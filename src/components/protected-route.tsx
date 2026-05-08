import { useEffect, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../hooks/use-user';
import { useAuth } from '../providers/auth-provider';

interface Props {
  children: ReactNode;
  requiredRole?: 'artisan' | 'client' | 'admin';
}

export default function ProtectedRoute({ children, requiredRole }: Props) {
  // 1. Get the real-time auth state (fast)
  const { user: authUser, isLoading: authLoading } = useAuth();
  
  // 2. Get the database profile data (requires network)
  const { data: userData, isLoading: userLoading } = useUser();
  
  const navigate = useNavigate();
  const location = useLocation();

  // Combine loading states
  const combinedLoading = authLoading || userLoading;

  useEffect(() => {
    // 3. Wait for both auth and profile to resolve
    if (combinedLoading) return;

    // 4. Auth Check
    if (!authUser) {
      const isAuthRedirect = location.hash.includes('access_token') || location.hash.includes('type=recovery');
      
      if (!isAuthRedirect && location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
      return;
    }

    // 5. Resolve Role (Priority: JWT Metadata > Database Profile)
    // We use userData (from useUser query) here because it contains the profile merge
    const userRole = authUser.app_metadata?.role || userData?.profile?.role;

    // 6. Force Onboarding for users with no role
    if (!userRole && location.pathname !== '/onboarding') {
      navigate('/onboarding', { replace: true });
      return;
    }

    // 7. Admin Steering & Bypass
    if (userRole === 'admin') {
      const isAdminPath = location.pathname.startsWith('/admin') || location.pathname === '/admin-dashboard';
      const isSharedPath = location.pathname === '/profile';
      
      if (!isAdminPath && !isSharedPath) {
        navigate('/admin-dashboard', { replace: true });
      }
      return;
    }

    // 8. Role-Based Steering (Artisans/Clients)
    if (userRole && requiredRole && userRole !== requiredRole) {
      const destination = 
          userRole === 'artisan' ? '/artisan-dashboard' : 
          '/marketplace';
      
      navigate(destination, { replace: true });
    }
  }, [authUser, userData, combinedLoading, navigate, requiredRole, location.pathname, location.hash]);

  if (combinedLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-gray-500">Checking credentials...</p>
      </div>
    );
  }

  // Prevent rendering content if the user is in the middle of a redirect
  const currentUserRole = authUser?.app_metadata?.role || userData?.profile?.role;
  if (requiredRole && currentUserRole !== requiredRole) return null;

  return authUser ? <>{children}</> : null;
}
