import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';

const ViewAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get('/admin/appointments');
        setAppointments(res.data);
      } catch (error) {
        // Handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const pendingAppointments = appointments.filter(appt => appt.Status === 'Pending Approval');
  const upcomingAppointments = appointments.filter(appt => appt.Status === 'Scheduled');
  const completedAppointments = appointments.filter(appt => appt.Status === 'Completed');

  const renderAppointmentList = (apps, title) => (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-700 mb-4">{title}</h2>
      {apps.length > 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {apps.map((appt) => (
              <li key={appt.Appointment_ID}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium text-indigo-600 truncate">{appt.Patient_Name}</p>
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
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500 mr-6">
                        Dr. {appt.Doctor_Name}
                      </p>
                      <p className="flex items-center text-sm text-gray-500">
                        {format(new Date(appt.Appointment_Date), 'MMMM dd, yyyy')} at {appt.Appointment_Time}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-center text-gray-500">No {title.toLowerCase()} appointments.</p>
      )}
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">View All Appointments</h1>
      {loading ? (
        <p>Loading appointments...</p>
      ) : (
        <>
          {renderAppointmentList(pendingAppointments, 'Pending Approval')}
          {renderAppointmentList(upcomingAppointments, 'Upcoming')}
          {renderAppointmentList(completedAppointments, 'Completed')}
        </>
      )}
    </div>
  );
};

export default ViewAppointments;
