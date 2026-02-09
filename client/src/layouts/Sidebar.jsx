import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ChartBarIcon, DocumentTextIcon, CalendarIcon, UserGroupIcon, 
  BuildingLibraryIcon, UsersIcon, ClipboardDocumentListIcon, 
  CurrencyDollarIcon, ShieldCheckIcon, MagnifyingGlassIcon 
} from '@heroicons/react/24/outline';

const patientNav = [
  { name: 'Dashboard', href: '/patient/dashboard', icon: ChartBarIcon },
  { name: 'My History', href: '/patient/history', icon: DocumentTextIcon },
  { name: 'Billing', href: '/patient/billing', icon: CurrencyDollarIcon },
  { name: 'Book Appointment', href: '/patient/book-appointment', icon: CalendarIcon },
];

const doctorNav = [
  { name: 'Dashboard', href: '/doctor/dashboard', icon: ChartBarIcon },
  { name: 'Patient Search', href: '/doctor/patient-search', icon: MagnifyingGlassIcon },
];

const adminNav = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: ChartBarIcon },
  { name: 'Doctors', href: '/admin/doctors', icon: UserGroupIcon },
  { name: 'Departments', href: '/admin/departments', icon: BuildingLibraryIcon },
  { name: 'Patients', href: '/admin/patients', icon: UsersIcon },
  { name: 'Schedule', href: '/admin/schedule', icon: ClipboardDocumentListIcon },
  { name: 'Appointments', href: '/admin/appointments', icon: CalendarIcon },
  { name: 'Billing', href: '/admin/billing', icon: CurrencyDollarIcon },
  { name: 'Audit Log', href: '/admin/audit-log', icon: ShieldCheckIcon },
];

const Sidebar = () => {
  const { user } = useAuth();

  let navigation = [];
  if (user?.role === 'patient') navigation = patientNav;
  if (user?.role === 'doctor') navigation = doctorNav;
  if (user?.role === 'admin') navigation = adminNav;

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 shadow-md">
      <div className="p-4">
        <nav className="mt-5">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 mt-2 text-gray-700 dark:text-gray-200 rounded-md ` +
                (isActive ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-white' : 'hover:bg-gray-200 dark:hover:bg-gray-700')
              }
            >
              <item.icon className="h-6 w-6" />
              <span className="ml-3">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
