import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

const PatientBilling = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleConfirmPayment = async (billId) => {
    try {
      await api.put(`/patients/billing/${billId}/confirm`);
      toast.success('Payment confirmation sent!');
      // Refresh the bills list
      const res = await api.get('/patients/billing');
      setBills(res.data);
    } catch (error) {
      // Handled by interceptor
    }
  };

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const res = await api.get('/patients/billing');
        setBills(res.data);
      } catch (error) {
        // Handled by interceptor
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Billing History</h1>
      {loading ? (
        <p>Loading billing history...</p>
      ) : bills.length > 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {bills.map((bill) => (
              <li key={bill.Bill_ID}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium text-indigo-600 truncate">
                      Appointment with Dr. {bill.Doctor_Name} on {format(new Date(bill.Appointment_Date), 'MMMM dd, yyyy')}
                    </p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.Payment_Status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {bill.Payment_Status}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500 mr-6">
                        Total Amount: ${(parseFloat(bill.Base_Fee) + parseFloat(bill.Additional_Charges || 0)).toFixed(2)}
                      </p>
                      <p className="flex items-center text-sm text-gray-500">
                        Payment Method: {bill.Payment_Method || 'N/A'}
                      </p>
                    </div>
                    {bill.Payment_Status === 'Pending' && (
                      <button 
                        onClick={() => handleConfirmPayment(bill.Bill_ID)}
                        className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        I've Paid
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-center text-gray-500">You have no billing history.</p>
      )}
    </div>
  );
};

export default PatientBilling;
