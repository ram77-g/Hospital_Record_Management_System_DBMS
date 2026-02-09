import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const ProfilePage = () => {
  const { user, setUser } = useAuth(); // Assuming setUser is exposed by AuthContext to update user state
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      Name: user?.Name,
      Email: user?.Email,
      Contact_No: user?.Contact_No,
      Address: user?.Address,
    }
  });
  const [loading, setLoading] = useState(false);

  const getUpdateEndpoint = () => {
    switch (user.role) {
      case 'patient': return '/patients/profile';
      case 'doctor': return '/doctors/profile';
      // Add admin profile endpoint if it exists
      // case 'admin': return '/admin/profile';
      default: throw new Error('Invalid user role');
    }
  }

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const endpoint = getUpdateEndpoint();
      const res = await api.put(endpoint, data);
      // Update the user in the context
      // This is a simple implementation; a more robust solution might refetch the user
      setUser(prevUser => ({ ...prevUser, ...res.data.user }));
      toast.success('Profile updated successfully!');
    } catch (error) {
      // Error is handled by api interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Full Name</label>
          <input {...register('Name', { required: 'Name is required' })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          {errors.Name && <p className="text-red-500 text-xs mt-1">{errors.Name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email Address</label>
          <input type="email" {...register('Email', { required: 'Email is required' })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          {errors.Email && <p className="text-red-500 text-xs mt-1">{errors.Email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contact Number</label>
          <input {...register('Contact_No')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        {user.role === 'patient' && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea {...register('Address')} rows="3" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">New Password (optional)</label>
          <input type="password" {...register('Password')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" placeholder="Leave blank to keep current password" />
        </div>
        <div>
          <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
