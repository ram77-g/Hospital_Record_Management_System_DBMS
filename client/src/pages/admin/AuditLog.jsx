import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/audit-log');
        setLogs(res.data);
      } catch (error) {
        // Handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">System Audit Log</h1>
      {loading ? (
        <p>Loading logs...</p>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {logs.map((log) => (
              <li key={log.Audit_ID} className="p-4">
                <div className="flex space-x-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{log.TableName} - {log.Action}</h3>
                      <p className="text-sm text-gray-500">{format(new Date(log.Change_Timestamp), 'Pp')}</p>
                    </div>
                    <p className="text-sm text-gray-500">
                      Record ID: {log.Record_PK} | User: {log.User_Type} ({log.User_ID})
                    </p>
                    {log.Old_Values && <p className="text-sm text-gray-600 bg-red-50 p-2 rounded"><strong>Old:</strong> {log.Old_Values}</p>}
                    {log.New_Values && <p className="text-sm text-gray-600 bg-green-50 p-2 rounded"><strong>New:</strong> {log.New_Values}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AuditLog;
