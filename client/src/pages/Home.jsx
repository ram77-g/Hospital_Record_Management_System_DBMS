import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Welcome to MediConnect</h1>
      {!user && (
        <div className="space-x-3">
          <Link to="/login" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Login</Link>
          <Link to="/register" className="px-4 py-2 bg-gray-200 rounded-md">Register</Link>
        </div>
      )}
      {user && (
        <p className="text-gray-600">Use the sidebar to navigate your dashboard features.</p>
      )}
    </div>
  );
};

export default Home;


