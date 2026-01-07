import React from 'react';
import { Link, useHistory } from 'react-router-dom';

const Navbar = () => {
  const history = useHistory();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isLoggedIn = localStorage.getItem('token');
  const isAdmin = user.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    history.push('/login');
  };

  return (
    <div className="navbar">
      <Link to="/">Library</Link>
      {isLoggedIn ? (
        <>
          <Link to="/">Books</Link>
          <Link to="/my-books">My Books</Link>
          {isAdmin && <Link to="/admin">Admin</Link>}
          <span style={{ marginLeft: '20px' }}>{user.name}</span>
          <button onClick={handleLogout} style={{ float: 'right' }}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </div>
  );
};

export default Navbar;