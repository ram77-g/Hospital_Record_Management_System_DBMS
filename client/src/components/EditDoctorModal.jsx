import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const EditDoctorModal = ({ isOpen, onClose, onDoctorUpdated, doctor }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (doctor) {
      setName(doctor.Name || '');
      setEmail(doctor.Email || '');
      setSpecialization(doctor.Specialization || '');
      setDepartmentId(doctor.Department_ID || '');
      // MySQL BOOLEAN is TINYINT(1), so check for 1 or true
      setAvailable(doctor.Available === 1 || doctor.Available === true);
    }
    if (isOpen) {
      const fetchDepartments = async () => {
        try {
          const res = await api.get('/admin/departments');
          setDepartments(res.data);
        } catch (error) {
          // Handled by interceptor
        }
      };
      fetchDepartments();
    }
  }, [doctor, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const toastId = toast.loading('Updating doctor...');
    try {
      await api.put(`/admin/doctors/${doctor.Doctor_ID}`, {
        Name: name,
        Email: email,
        Specialization: specialization,
        Department_ID: departmentId,
        Available: available,
      });
      toast.success('Doctor updated successfully!', { id: toastId });
      onDoctorUpdated();
      onClose();
    } catch (error) {
      toast.error('Failed to update doctor.', { id: toastId });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3 text-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Edit Doctor</h3>
          <form onSubmit={handleSubmit} className="mt-2 px-7 py-3">
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 mb-3 text-sm leading-tight text-gray-700 border rounded shadow-sm appearance-none focus:outline-none focus:shadow-outline"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 mb-3 text-sm leading-tight text-gray-700 border rounded shadow-sm appearance-none focus:outline-none focus:shadow-outline"
              required
            />
            <input
              type="text"
              placeholder="Specialization"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full px-3 py-2 mb-3 text-sm leading-tight text-gray-700 border rounded shadow-sm appearance-none focus:outline-none focus:shadow-outline"
              required
            />
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full px-3 py-2 mb-3 text-sm leading-tight text-gray-700 border rounded shadow-sm appearance-none focus:outline-none focus:shadow-outline"
              required
            >
              <option value="">Select Department</option>
              {departments.map(dep => (
                <option key={dep.Department_ID} value={dep.Department_ID}>
                  {dep.Department_Name}
                </option>
              ))}
            </select>
            <div className="flex items-center my-4">
              <input
                id="available-checkbox"
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="available-checkbox" className="ml-2 block text-sm text-gray-900">
                Available for appointments
              </label>
            </div>
            <div className="items-center gap-2 mt-3 sm:flex">
              <button
                type="submit"
                className="w-full mt-2 p-2.5 flex-1 text-white bg-indigo-600 rounded-md outline-none ring-offset-2 ring-indigo-600 focus:ring-2"
              >
                Update Doctor
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full mt-2 p-2.5 flex-1 text-gray-800 rounded-md outline-none border ring-offset-2 ring-indigo-600 focus:ring-2"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditDoctorModal;
