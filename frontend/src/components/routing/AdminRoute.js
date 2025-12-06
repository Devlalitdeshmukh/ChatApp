import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminRoute = ({ component: Component }) => {
  const { isAuthenticated, user, loading } = useSelector(state => state.auth);

  if (loading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated && user && user.role === 'admin' ? (
    <Component />
  ) : (
    <Navigate to="/dashboard" />
  );
};

export default AdminRoute;