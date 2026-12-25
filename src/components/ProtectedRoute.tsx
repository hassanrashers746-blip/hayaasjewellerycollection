import { ReactNode } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({
  children,
  requireAdmin = false,
}: {
  children: ReactNode;
  requireAdmin?: boolean;
}) {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-7 h-7 border border-[#D8C5A5] border-t-[#252525] rounded-full animate-spin" />
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A7152]">Loading account…</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-[#A58B68]">Restricted Area</p>
        <h1 className="font-serif text-4xl mt-3 text-[#252525]">Admin Access Required</h1>
        <p className="text-sm text-[#5C564E] mt-3 max-w-md">
          This dashboard is reserved for Hayaas Jewellery Collection administrators. Please sign in
          with an admin account to manage inventory and orders.
        </p>
        <Link
          to="/"
          className="mt-7 px-8 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.2em] hover:bg-[#A58B68] transition-colors"
        >
          Return Home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
