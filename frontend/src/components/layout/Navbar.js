import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaUser, FaSignOutAlt, FaUsersCog } from 'react-icons/fa';
import { logout } from '../../reducers/authReducer';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          ChatApp
        </Link>
        
        {isAuthenticated && (
          <ul className="nav-menu">
            <li className="nav-item">
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
            </li>
            
            <li className="nav-item">
              <Link to="/profile" className="nav-link">
                <FaUser /> Profile
              </Link>
            </li>
            
            {user && user.role === 'admin' && (
              <li className="nav-item">
                <Link to="/admin" className="nav-link">
                  <FaUsersCog /> Admin
                </Link>
              </li>
            )}
            
            <li className="nav-item">
              <button onClick={handleLogout} className="nav-link btn-logout">
                <FaSignOutAlt /> Logout
              </button>
            </li>
          </ul>
        )}
        
        {!isAuthenticated && (
          <ul className="nav-menu">
            <li className="nav-item">
              <Link to="/login" className="nav-link">
                Login
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/register" className="nav-link">
                Register
              </Link>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;