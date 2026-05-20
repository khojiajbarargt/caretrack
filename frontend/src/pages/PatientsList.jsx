import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

export default function PatientsList() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const canEdit = user?.role === 'admin' || user?.role === 'clinician';

  const loadPatients = async () => {
    const params = new URLSearchParams({ page, limit: 10 });
    if (search) params.set('search', search);
    const result = await api.get(`/patients?${params}`);
    setPatients(result.data);
    setPagination(result.pagination);
  };

  useEffect(() => {
    loadPatients().catch(() => toast.error('Failed to load patients'));
  }, [page, search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete patient ${name}?`)) return;
    try {
      await api.delete(`/patients/${id}`);
      toast.success('Patient deleted');
      loadPatients();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Patients</h1>
        {canEdit && (
          <Link
            to="/patients/new"
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            Add Patient
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by name..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="mb-4 w-full max-w-md rounded border px-3 py-2"
      />

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Assigned Doctor</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.patient_id} className="border-b">
                <td className="px-4 py-3">
                  <Link to={`/patients/${p.patient_id}`} className="text-blue-600 hover:underline">
                    {p.first_name} {p.last_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{p.date_of_birth}</td>
                <td className="px-4 py-3">{p.gender}</td>
                <td className="px-4 py-3">
                  Dr {p.doctor_first_name} {p.doctor_last_name}
                </td>
                <td className="px-4 py-3 space-x-2">
                  <Link to={`/patients/${p.patient_id}`} className="text-blue-600 hover:underline">
                    View
                  </Link>
                  {canEdit && (
                    <Link
                      to={`/patients/${p.patient_id}/edit`}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </Link>
                  )}
                  {user?.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(p.patient_id, `${p.first_name} ${p.last_name}`)
                      }
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
