import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ScheduleAppointment = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, patRes] = await Promise.all([
          api.get('/public/doctors'),
          api.get('/admin/patients') // Admins can get all patients
        ]);
        setDoctors(docRes.data);
        setPatients(patRes.data);
      } catch (error) {
        toast.error('Could not fetch doctors or patients.');
      }
    };
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/admin/appointments', data);
      toast.success('Appointment scheduled successfully!');
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Schedule New Appointment</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Patient</label>
          <select {...register('Patient_ID', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            {patients.map(p => <option key={p.Patient_ID} value={p.Patient_ID}>{p.Name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Doctor</label>
          <select {...register('Doctor_ID', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            {doctors.length > 0 ? (
              doctors.map(d => <option key={d.Doctor_ID} value={d.Doctor_ID}>Dr. {d.Name} ({d.Specialization})</option>)
            ) : (
              <option disabled>No doctors available</option>
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Date</label>
          <input type="date" {...register('Appointment_Date', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Time</label>
          <input type="time" {...register('Appointment_Time', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
        <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
          {loading ? 'Scheduling...' : 'Schedule'}
        </button>
      </form>
    </div>
  );
};

export default ScheduleAppointment;
