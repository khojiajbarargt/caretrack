import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentPatients, setRecentPatients] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.role === 'admin') {
          const data = await api.get('/stats');
          setStats(data);
        }
      } catch {
        setStats(null);
      }

      try {
        const result = await api.get('/patients?page=1&limit=5');
        setRecentPatients(result.data || []);
      } catch {
        setRecentPatients([]);
      }
    };
    load();
  }, [user]);

  const statCards = stats
    ? [
        { label: 'Total Doctors', value: stats.totalDoctors },
        { label: 'Total Patients', value: stats.totalPatients },
        { label: 'Total Diagnoses', value: stats.totalDiagnoses },
        { label: 'Total Records', value: stats.totalRecords },
      ]
    : [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      {user?.role === 'admin' && statCards.length > 0 && (
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-lg bg-white p-6 shadow">
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="mt-2 text-3xl font-bold text-blue-700">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">Recent Patients</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2">Name</th>
              <th className="py-2">Assigned Doctor</th>
            </tr>
          </thead>
          <tbody>
            {recentPatients.map((p) => (
              <tr key={p.patient_id} className="border-b last:border-0">
                <td className="py-3">
                  <Link
                    to={`/patients/${p.patient_id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {p.first_name} {p.last_name}
                  </Link>
                </td>
                <td className="py-3">
                  Dr {p.doctor_first_name} {p.doctor_last_name}
                </td>
              </tr>
            ))}
            {recentPatients.length === 0 && (
              <tr>
                <td colSpan={2} className="py-4 text-center text-gray-400">
                  No patients found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
