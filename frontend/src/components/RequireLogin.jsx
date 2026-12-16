import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../services/auth';

// Sends visitors who are not logged in to the login page.
export default function RequireLogin({ children }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}