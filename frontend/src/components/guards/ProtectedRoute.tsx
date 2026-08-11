import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="loading-spinner">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page-container page-enter">
        <div className="empty-state">
          <div className="empty-icon">🔒</div>
          <h3>Access Denied</h3>
          <p>You don't have permission to access this page. Required role: {roles.join(', ')}</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
