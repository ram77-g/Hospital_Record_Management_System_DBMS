import React, { useState, useEffect } from 'react';
import RescheduleModal from '../../components/RescheduleModal';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchPendingAppointments = async () => {
    try {
      const res = await api.get('/admin/appointments/pending');
      setAppointments(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingAppointments();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/admin/appointments/${id}/status`, { Status: status });
      toast.success(`Appointment ${status.toLowerCase()}ed successfully!`);
      fetchPendingAppointments(); // Refresh the list
    } catch (error) {
      // Handled by interceptor
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-8">
      <div className="py-8">
        {selectedAppointment && (
          <RescheduleModal 
            appointment={selectedAppointment}
            onSave={(id, data) => {
              handleUpdateStatus(id, data.Status, data);
              setSelectedAppointment(null);
            }}
            onCancel={() => setSelectedAppointment(null)}
          />
        )}
        <div>
          <h2 className="text-2xl font-semibold leading-tight">Manage Appointment Requests</h2>
        </div>
        <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
          <div className="inline-block min-w-full shadow rounded-lg overflow-hidden">
            <table className="min-w-full leading-normal">
              <thead>
                <tr>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" className="text-center py-4">Loading...</td></tr>
                ) : appointments.length > 0 ? (
                  appointments.map(appt => (
                    <tr key={appt.Appointment_ID}>
                      <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">{appt.Patient_Name}</p>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">{appt.Doctor_Name}</p>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">
                          {format(new Date(appt.Appointment_Date), 'MMMM dd, yyyy')} at {appt.Appointment_Time}
                        </p>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                        <button onClick={() => handleUpdateStatus(appt.Appointment_ID, 'Scheduled')} className="mr-2 bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
                          Approve
                        </button>
                        <button onClick={() => setSelectedAppointment(appt)} className="mr-2 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                          Reschedule
                        </button>
                        <button onClick={() => handleUpdateStatus(appt.Appointment_ID, 'Cancelled')} className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
                          Deny
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center py-4">No pending appointments.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageAppointments;
