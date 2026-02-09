import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/patients/appointments');
      setAppointments(res.data);
    } catch (error) {
      // Error is handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      // For patient, we only allow them to accept a reschedule, which sets status to 'Scheduled'
      await api.put(`/admin/appointments/${id}/status`, { Status: status });
      toast.success(`Appointment status updated successfully!`);
      fetchAppointments(); // Refresh the list
    } catch (error) {
      // Handled by interceptor
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Upcoming Appointments</h1>
      {loading ? (
        <p>Loading appointments...</p>
      ) : appointments.length > 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {appointments.map((appt) => (
              <li key={appt.Appointment_ID}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium text-indigo-600 truncate">Dr. {appt.Doctor_Name}</p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        appt.Status === 'Scheduled' ? 'bg-green-100 text-green-800' :
                        appt.Status === 'Pending Approval' ? 'bg-yellow-100 text-yellow-800' :
                        appt.Status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {appt.Status}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex flex-col">
                      <p className="flex items-center text-sm text-gray-500">
                        {appt.Specialization}
                      </p>
                      {appt.Status === 'Rescheduled' && appt.Notes && (
                        <p className="mt-2 flex items-center text-sm text-yellow-600">Admin Notes: {appt.Notes}</p>
                      )}
                    </div>
                    <div className="mt-2 flex flex-col items-end text-sm text-gray-500 sm:mt-0">
                      <p>{format(new Date(appt.Appointment_Date), 'MMMM dd, yyyy')} at {appt.Appointment_Time}</p>
                      {appt.Status === 'Rescheduled' && (
                        <div className="mt-2 flex items-center">
                          <button onClick={() => handleUpdateStatus(appt.Appointment_ID, 'Scheduled')} className="mr-2 bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded text-xs">
                            Accept
                          </button>
                          <button onClick={() => handleUpdateStatus(appt.Appointment_ID, 'Cancelled')} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-xs">
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-center text-gray-500">You have no upcoming appointments.</p>
      )}
    </div>
  );
};

export default PatientDashboard;
