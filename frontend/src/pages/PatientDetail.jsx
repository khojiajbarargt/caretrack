import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import SeverityBadge from '../components/SeverityBadge';

export default function PatientDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const canAddDiagnosis = user?.role === 'admin' || user?.role === 'clinician';

  useEffect(() => {
    api.get(`/patients/${id}`).then(setPatient).catch(() => setPatient(null));
  }, [id]);

  if (!patient) {
    return <p className="text-gray-500">Loading...</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        {patient.first_name} {patient.last_name}
      </h1>

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">Personal Details</h2>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p>
            <span className="font-medium">Name:</span> {patient.first_name} {patient.last_name}
          </p>
          <p>
            <span className="font-medium">Date of birth:</span> {patient.date_of_birth}
          </p>
          <p>
            <span className="font-medium">Gender:</span> {patient.gender}
          </p>
          <p>
            <span className="font-medium">Email:</span> {patient.email || '—'}
          </p>
          <p>
            <span className="font-medium">Phone:</span> {patient.phone || '—'}
          </p>
          <p className="sm:col-span-2">
            <span className="font-medium">Address:</span> {patient.address || '—'}
          </p>
        </div>
      </section>

      <section className="rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">Assigned Doctor</h2>
        <p className="font-medium">
          Dr {patient.doctor_first_name} {patient.doctor_last_name}
        </p>
        <p className="mt-1 text-sm text-gray-600">{patient.doctor_specialty}</p>
        <p className="text-sm text-gray-600">{patient.doctor_department}</p>
        <Link
          to={`/doctors/${patient.doctor_id}`}
          className="mt-3 inline-block text-blue-600 hover:underline"
        >
          View doctor profile
        </Link>
      </section>

      <section className="rounded-lg bg-white p-6 shadow">
        {canAddDiagnosis && (
          <Link
            to={`/diseases/new?patient_id=${patient.patient_id}`}
            className="mb-4 inline-block rounded bg-blue-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-blue-700"
          >
            Add Diagnosis
          </Link>
        )}
        <h2 className="mb-4 text-lg font-semibold">Diagnoses</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="px-4 py-3">ICD Code</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {(patient.diseases || []).map((d) => (
                <tr key={d.disease_id} className="border-b">
                  <td className="px-4 py-3">{d.icd_code}</td>
                  <td className="px-4 py-3">{d.icd_description}</td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={d.severity} />
                  </td>
                  <td className="px-4 py-3">{d.notes || '—'}</td>
                  <td className="px-4 py-3">
                    {d.created_at ? new Date(d.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
              {(!patient.diseases || patient.diseases.length === 0) && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                    No diagnoses recorded
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
