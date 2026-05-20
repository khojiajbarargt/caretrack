import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function DoctorDetail() {
  const { user } = useAuth();
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    api.get(`/doctors/${id}`).then(setDoctor).catch(() => setDoctor(null));
  }, [id]);

  if (!doctor) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Dr {doctor.first_name} {doctor.last_name}
        </h1>
        {user?.role === 'admin' && (
          <Link to={`/doctors/${id}/edit`} className="text-blue-600 hover:underline">
            Edit
          </Link>
        )}
      </div>

      <div className="mb-8 rounded-lg bg-white p-6 shadow">
        <p>
          <span className="font-medium">Specialty:</span> {doctor.specialty}
        </p>
        <p className="mt-2">
          <span className="font-medium">Department:</span> {doctor.department}
        </p>
        <p className="mt-2">
          <span className="font-medium">Email:</span> {doctor.email}
        </p>
        {doctor.phone && (
          <p className="mt-2">
            <span className="font-medium">Phone:</span> {doctor.phone}
          </p>
        )}
      </div>

      <h2 className="mb-4 text-lg font-semibold">Assigned Patients</h2>
      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">DOB</th>
              <th className="px-4 py-3">Gender</th>
            </tr>
          </thead>
          <tbody>
            {(doctor.patients || []).map((p) => (
              <tr key={p.patient_id} className="border-b">
                <td className="px-4 py-3">
                  <Link to={`/patients/${p.patient_id}`} className="text-blue-600 hover:underline">
                    {p.first_name} {p.last_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{p.date_of_birth}</td>
                <td className="px-4 py-3">{p.gender}</td>
              </tr>
            ))}
            {(!doctor.patients || doctor.patients.length === 0) && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-gray-400">
                  No patients assigned
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
