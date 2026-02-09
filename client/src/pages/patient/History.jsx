import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';

const PatientHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/patients/history');
        setHistory(res.data);
      } catch (error) {
        // Error handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Medical History</h1>
      {loading ? (
        <p>Loading history...</p>
      ) : history.length > 0 ? (
        <div className="space-y-8">
          {history.map((record, index) => (
            <div key={record.Record_ID || index} className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Appointment with Dr. {record.Doctor_Name} on {format(new Date(record.Appointment_Date), 'MMMM dd, yyyy')}
              </h3>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-gray-600">Diagnosis</p>
                  <p className="text-gray-800">{record.Diagnosis || 'N/A'}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Prescription</p>
                  <p className="text-gray-800">{record.Prescription || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="font-semibold text-gray-600">Treatment Notes</p>
                  <p className="text-gray-800">{record.Treatment_Notes || 'N/A'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500">No medical history found.</p>
      )}
    </div>
  );
};

export default PatientHistory;
