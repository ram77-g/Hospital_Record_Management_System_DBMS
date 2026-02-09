import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const BookAppointment = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/patients/doctors');
        setDoctors(res.data);
      } catch (error) {
        // Error is handled by interceptor
      }
    };
    fetchDoctors();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/patients/appointments', { ...data, Status: 'Pending Approval' });
      toast.success('Appointment requested successfully!');
      navigate('/patient/dashboard');
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Book a New Appointment</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Doctor</label>
          <select {...register('Doctor_ID', { required: 'Please select a doctor' })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">-- Select a Doctor --</option>
            {/* This part will not work until the doctor fetching is resolved */}
            {doctors.map(doc => (
              <option key={doc.Doctor_ID} value={doc.Doctor_ID}>
                Dr. {doc.Name} ({doc.Specialization})
              </option>
            ))}
          </select>
          {errors.Doctor_ID && <p className="text-red-500 text-xs mt-1">{errors.Doctor_ID.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Appointment Date</label>
          <input type="date" {...register('Appointment_Date', { required: 'Date is required' })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          {errors.Appointment_Date && <p className="text-red-500 text-xs mt-1">{errors.Appointment_Date.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Appointment Time</label>
          <input type="time" {...register('Appointment_Time', { required: 'Time is required' })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
          {errors.Appointment_Time && <p className="text-red-500 text-xs mt-1">{errors.Appointment_Time.message}</p>}
        </div>

        <div>
          <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
            {loading ? 'Booking...' : 'Book Appointment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookAppointment;
