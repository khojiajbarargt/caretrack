import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linksByRole = {
  admin: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/patients', label: 'Patients' },
    { to: '/diseases', label: 'Diseases' },
    { to: '/medical-records', label: 'Medical Records' },
    { to: '/users', label: 'Users' },
  ],
  clinician: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/patients', label: 'Patients' },
    { to: '/diseases', label: 'Diseases' },
    { to: '/medical-records', label: 'Medical Records' },
  ],
  receptionist: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/patients', label: 'Patients' },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = linksByRole[user?.role] || [];

  return (
    <nav className="bg-blue-800 text-white shadow">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-lg font-bold">
            CareTrack Clinic
          </Link>
          <div className="hidden gap-4 sm:flex">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm hover:text-blue-200 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm">
            {user?.full_name}{' '}
            <span className="rounded bg-blue-700 px-2 py-0.5 text-xs capitalize">
              {user?.role}
            </span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded bg-blue-600 px-3 py-1 text-sm hover:bg-blue-500"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
