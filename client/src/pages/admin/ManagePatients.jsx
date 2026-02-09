import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import AddPatientModal from '../../components/AddPatientModal';
import EditPatientModal from '../../components/EditPatientModal'; // Import the modal
import { toast } from 'react-hot-toast';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null); // State for modal visibility

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/patients');
      setPatients(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleEdit = (patient) => {
    setSelectedPatient(patient);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (patient) => {
    if (window.confirm(`Are you sure you want to delete the patient ${patient.Name}?`)) {
      try {
        await api.delete(`/admin/patients/${patient.Patient_ID}`);
        toast.success('Patient deleted successfully');
        fetchPatients(); // Refresh the list
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const handlePatientAdded = () => {
    fetchPatients();
    setIsAddModalOpen(false);
  };

  const handlePatientUpdated = () => {
    fetchPatients();
    setIsEditModalOpen(false);
  };

  const columns = useMemo(() => [
    { Header: 'Name', accessor: 'Name' },
    { Header: 'Email', accessor: 'Email' },
    { Header: 'Gender', accessor: 'Gender' },
    { Header: 'Contact No', accessor: 'Contact_No' },
  ], []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Patients</h1>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Add New Patient
        </button>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={patients} onEdit={handleEdit} onDelete={handleDelete} />}
      <AddPatientModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onPatientAdded={handlePatientAdded} 
      />
      {selectedPatient && (
        <EditPatientModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onPatientUpdated={handlePatientUpdated}
          patient={selectedPatient}
        />
      )}
    </div>
  );
};

export default ManagePatients;
