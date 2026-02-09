import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';
import { Link, useLocation } from 'react-router-dom';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors/appointments');
      setAppointments(res.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments, location.state?.refresh]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Today's Appointments</h1>
      {loading ? (
        <p>Loading appointments...</p>
      ) : appointments.length > 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {appointments.map((appt) => (
              <li key={appt.Appointment_ID}>
                <Link to={`/doctor/patient/${appt.Patient_ID}/history`} state={{ appointmentId: appt.Appointment_ID }} className="block hover:bg-gray-50">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <p className="text-lg font-medium text-indigo-600 truncate">{appt.Patient_Name}</p>
                      <div className="ml-2 flex-shrink-0 flex">
                        <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${appt.Status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                          {appt.Status}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          {format(new Date(appt.Appointment_Date), 'MMMM dd, yyyy')} at {appt.Appointment_Time}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-center text-gray-500">You have no appointments scheduled for today.</p>
      )}
    </div>
  );
};

export default DoctorDashboard;
