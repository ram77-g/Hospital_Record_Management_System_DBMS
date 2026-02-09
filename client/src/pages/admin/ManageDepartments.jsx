import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import CrudTable from '../../components/CrudTable';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';

const ManageDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/departments');
      setDepartments(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleEdit = (dept) => {
    toast('Edit functionality not implemented in this demo.');
    console.log('Edit department:', dept);
  };

  const handleDelete = async (dept) => {
    if (window.confirm(`Are you sure you want to delete the ${dept.Department_Name} department?`)) {
      try {
        await api.delete(`/admin/departments/${dept.Department_ID}`);
        toast.success('Department deleted successfully');
        fetchDepartments();
      } catch (error) {
        // Handled by interceptor
      }
    }
  };

  const onAddDepartment = async (data) => {
    try {
      await api.post('/admin/departments', data);
      toast.success('Department added successfully');
      fetchDepartments();
      reset();
    } catch (error) {
      // Handled by interceptor
    }
  };

  const columns = useMemo(() => [
    { Header: 'Name', accessor: 'Department_Name' },
    { Header: 'Location', accessor: 'Location' },
  ], []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Departments</h1>
      <div className="mb-6 p-4 bg-white rounded shadow-md">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Add New Department</h2>
        <form onSubmit={handleSubmit(onAddDepartment)} className="flex items-center space-x-4">
          <input {...register('Department_Name', { required: true })} placeholder="Department Name" className="border p-2 rounded w-full" />
          <input {...register('Location', { required: true })} placeholder="Location" className="border p-2 rounded w-full" />
          <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Add Department</button>
        </form>
      </div>
      {loading ? <p>Loading...</p> : <CrudTable columns={columns} data={departments} onEdit={handleEdit} onDelete={handleDelete} />}
    </div>
  );
};

export default ManageDepartments;
