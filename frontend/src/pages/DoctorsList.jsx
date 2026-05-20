import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function DoctorsList() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const isAdmin = user?.role === 'admin';

  const loadDoctors = async () => {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await api.get(`/doctors${params}`);
    setDoctors(data);
  };

  useEffect(() => {
    loadDoctors().catch(() => toast.error('Failed to load doctors'));
  }, [search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete doctor ${name}?`)) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success('Doctor deleted');
      loadDoctors();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Doctors</h1>
        {isAdmin && (
          <Link
            to="/doctors/new"
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            Add Doctor
          </Link>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by name or specialty..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full max-w-md rounded border px-3 py-2"
      />

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Specialty</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.doctor_id} className="border-b">
                <td className="px-4 py-3">
                  Dr {d.first_name} {d.last_name}
                </td>
                <td className="px-4 py-3">{d.specialty}</td>
                <td className="px-4 py-3">{d.department}</td>
                <td className="px-4 py-3">{d.email}</td>
                <td className="px-4 py-3 space-x-2">
                  <Link
                    to={`/doctors/${d.doctor_id}`}
                    className="text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                  {isAdmin && (
                    <>
                      <Link
                        to={`/doctors/${d.doctor_id}/edit`}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(d.doctor_id, `${d.first_name} ${d.last_name}`)
                        }
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
