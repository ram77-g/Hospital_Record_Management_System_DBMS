import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';

const PatientFile = () => {
  const { patientId } = useParams();
  const location = useLocation();
  const appointmentId = location.state?.appointmentId;
  const [patientHistory, setPatientHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const navigate = useNavigate();

  const logViewAndFetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      // Step 1: Log the view. The backend uses the doctor's ID from the JWT.
      await api.post('/doctors/log-view', { patientId });
      toast.success('Patient view logged.');

      // Step 2: Fetch the patient's history.
      const res = await api.get(`/doctors/patients/${patientId}/history`);
      setPatientHistory(res.data);

    } catch (error) {
      // Error handled by interceptor
      toast.error("Could not load patient's file.");
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    logViewAndFetchHistory();
  }, [logViewAndFetchHistory]);

  const onAddDiagnostic = async (data) => {
    try {
      // The appointmentId needs to be selected from the patient's history.
      // This is a simplification; a real UI would have a dropdown or selection mechanism.
      if (!appointmentId) {
        toast.error("No appointment context found. Please return to the dashboard and select an appointment.");
        return;
      }

      await api.post('/doctors/diagnostics', {
        ...data,
        patientId,
        appointmentId
      });

      toast.success('Diagnostic record added successfully!');
      reset(); // Clear the form
      // Navigate back to the dashboard with a state to trigger refresh
      navigate('/doctor/dashboard', { state: { refresh: Date.now() } });
    } catch (error) {
      // The interceptor will show the specific error from the trigger if it occurs
    }
  };

  const patientInfo = patientHistory[0];

  return (
    <div>
      {loading ? (
        <p>Loading patient file...</p>
      ) : patientInfo ? (
        <div className="space-y-8">
          {/* Patient Header */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h1 className="text-3xl font-bold text-gray-900">{patientInfo.Patient_Name}</h1>
            <p className="text-gray-600">Age: {patientInfo.Patient_Age} | Gender: {patientInfo.Gender}</p>
            <p className="text-gray-600 mt-2"><strong>Pre-existing Conditions:</strong> {patientInfo.Patient_History_Summary || 'None'}</p>
          </div>

          {/* Add Diagnostic Form */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Diagnostic Record</h2>
            <form onSubmit={handleSubmit(onAddDiagnostic)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Diagnosis</label>
                <textarea {...register('diagnosis', { required: true })} rows="3" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Prescription</label>
                <textarea {...register('prescription')} rows="3" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Treatment Notes</label>
                <textarea {...register('notes')} rows="3" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">Add Record</button>
            </form>
          </div>

          {/* Medical History */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Patient Medical History</h2>
            <div className="space-y-6">
              {patientHistory.filter(r => r.Record_ID).map(record => (
                <div key={record.Record_ID} className="border-l-4 border-indigo-500 pl-4">
                  <p className="font-semibold">{format(new Date(record.Record_Date), 'MMMM dd, yyyy')} - Dr. {record.Doctor_Name}</p>
                  <p><strong>Diagnosis:</strong> {record.Diagnosis}</p>
                  <p><strong>Prescription:</strong> {record.Prescription}</p>
                  <p><strong>Notes:</strong> {record.Treatment_Notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-gray-500">Could not retrieve patient data.</p>
      )}
    </div>
  );
};

export default PatientFile;
