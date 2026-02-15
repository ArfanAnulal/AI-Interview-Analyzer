import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';

interface ProtectedRouteProps {
  roles?: number[]; // Array of allowed role IDs (e.g. [1] for Admin)
  children?: React.ReactNode;
}

export default function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    // You might want a better loading spinner here
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role if roles are specified
  if (roles && roles.length > 0) {
    if (!user || !roles.includes(user.roleId)) {
      // User authorized but not correct role
      // Could redirect to a "Not Authorized" page or dashboard
      return <Navigate to="/" replace />;
    }
  }

  return children ? children : <Outlet />;
}
