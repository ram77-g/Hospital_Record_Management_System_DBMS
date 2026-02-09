import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import AddDoctorModal from '../../components/AddDoctorModal';
import EditDoctorModal from '../../components/EditDoctorModal';
import { toast } from 'react-hot-toast';

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null); // State for modal visibility

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/doctors');
      setDoctors(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleEdit = (doctor) => {
    setSelectedDoctor(doctor);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (doctor) => {
    if (window.confirm(`Are you sure you want to delete Dr. ${doctor.Name}?`)) {
      try {
        await api.delete(`/admin/doctors/${doctor.Doctor_ID}`);
        toast.success('Doctor deleted successfully');
        fetchDoctors(); // Refresh the list
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const handleDoctorAdded = () => {
    fetchDoctors();
    setIsAddModalOpen(false);
  };

  const handleDoctorUpdated = () => {
    fetchDoctors();
    setIsEditModalOpen(false);
  };

  const columns = useMemo(() => [
    { Header: 'Name', accessor: 'Name' },
    { Header: 'Email', accessor: 'Email' },
    { Header: 'Specialization', accessor: 'Specialization' },
    { 
      Header: 'Available', 
      accessor: 'Available', 
      Cell: ({ value }) => (value ? 'Yes' : 'No') 
    },
  ], []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Doctors</h1>
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setIsAddModalOpen(true)} // Open the modal
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Add New Doctor
          </button>
        </div>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={doctors} onEdit={handleEdit} onDelete={handleDelete} />}
      <AddDoctorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onDoctorAdded={handleDoctorAdded}
      />
      {selectedDoctor && (
        <EditDoctorModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onDoctorUpdated={handleDoctorUpdated}
          doctor={selectedDoctor}
        />
      )}
    </div>
  );
};

export default ManageDoctors;
