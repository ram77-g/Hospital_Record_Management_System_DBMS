import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { 
  UserGroupIcon, BuildingLibraryIcon, UsersIcon, 
  ClipboardDocumentListIcon, CurrencyDollarIcon, ShieldCheckIcon 
} from '@heroicons/react/24/outline';

const adminLinks = [
  { name: 'Manage Doctors', href: '/admin/doctors', icon: UserGroupIcon, description: 'Add, edit, and remove doctor profiles.' },
  { name: 'Manage Departments', href: '/admin/departments', icon: BuildingLibraryIcon, description: 'Oversee hospital departments.' },
  { name: 'Manage Patients', href: '/admin/patients', icon: UsersIcon, description: 'View and manage patient records.' },
  { name: 'Schedule Appointment', href: '/admin/schedule', icon: ClipboardDocumentListIcon, description: 'Book appointments for patients.' },
  { name: 'Manage Appointments', href: '/admin/appointments/manage', icon: ClipboardDocumentListIcon, description: 'Approve or deny appointment requests.' },
  { name: 'Create Bills', href: '/admin/billing', icon: CurrencyDollarIcon, description: 'Generate and manage patient billing.' },
  { name: 'View Audit Log', href: '/admin/audit-log', icon: ShieldCheckIcon, description: 'Review system and data changes.' },
];

const AdminDashboard = () => {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const res = await api.get('/admin/appointments/pending');
        setPendingCount(res.data.length);
      } catch (error) {
        // Handled by interceptor
      }
    };
    fetchPendingCount();
  }, []);
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adminLinks.map((link) => (
          <Link key={link.name} to={link.href} className="block p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <link.icon className="h-8 w-8 text-indigo-600" aria-hidden="true" />
              </div>
              <div className="ml-4">
                <p className="text-lg font-medium text-gray-900">{link.name}</p>
                {link.name === 'Manage Appointments' && pendingCount > 0 && (
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500 text-white">
                    {pendingCount}
                  </span>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm text-gray-500">{link.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
