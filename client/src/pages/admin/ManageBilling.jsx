import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ManageBilling = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBillingData = async () => {
    try {
      const [unbilledRes, allBillsRes] = await Promise.all([
        api.get('/admin/unbilled-appointments'),
        api.get('/admin/billing')
      ]);
      setAppointments(unbilledRes.data);
      setBills(allBillsRes.data);
    } catch (error) {
      // Handled by interceptor
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/admin/billing', data);
      toast.success('Bill created successfully!');
      fetchBillingData(); // Refresh data
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayment = async (billId) => {
    try {
      await api.put(`/admin/billing/${billId}/approve`);
      toast.success('Payment approved!');
      fetchBillingData(); // Refresh data
    } catch (error) {
      // Handled by interceptor
    }
  };

  return (
    <div className="max-w-7xl mx-auto bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Billing</h1>
      
      {/* Create Bill Form */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Create a New Bill</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Appointment</label>
            <select {...register('Appointment_ID', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
              <option value="">-- Select Appointment --</option>
              {appointments.map(appt => (
                <option key={appt.Appointment_ID} value={appt.Appointment_ID}>
                  {`${appt.Patient_Name} with Dr. ${appt.Doctor_Name} on ${appt.Appointment_Date}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Base Fee</label>
            <input type="number" step="0.01" {...register('Base_Fee', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Additional Charges</label>
            <input type="number" step="0.01" {...register('Additional_Charges')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Payment Method</label>
            <input {...register('Payment_Method')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Payment Status</label>
            <select {...register('Payment_Status')} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
            {loading ? 'Creating...' : 'Create Bill'}
          </button>
        </form>
      </div>

      {/* All Bills Table */}
      <div>
        <h2 className="text-xl font-bold text-gray-700 mb-4">All Bills</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bills.map(bill => (
                <tr key={bill.Bill_ID} className={bill.Payment_Status === 'Pending Confirmation' ? 'bg-yellow-100' : ''}>
                  <td className="px-6 py-4 whitespace-nowrap">{bill.Patient_Name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{bill.Doctor_Name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${bill.Total_Amount}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{bill.Payment_Status}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {bill.Payment_Status === 'Pending Confirmation' && (
                      <button onClick={() => handleApprovePayment(bill.Bill_ID)} className="text-indigo-600 hover:text-indigo-900">Approve</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageBilling;
