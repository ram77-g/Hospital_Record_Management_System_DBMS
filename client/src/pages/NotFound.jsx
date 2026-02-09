import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-gray-600 mb-6">The page you are looking for could not be found.</p>
      <Link to="/" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Go Home</Link>
    </div>
  );
};

export default NotFoundPage;


