import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function MedicalRecordsList() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    api
      .get('/medical-records')
      .then(setRecords)
      .catch(() => toast.error('Failed to load medical records'));
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Medical Records</h1>
        <Link
          to="/medical-records/new"
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Add Record
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Patient Name</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Created By</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.record_id} className="border-b">
                <td className="px-4 py-3">
                  <Link to={`/patients/${r.patient_id}`} className="text-blue-600 hover:underline">
                    {r.patient_first_name} {r.patient_last_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{r.date}</td>
                <td className="max-w-md px-4 py-3">{r.notes}</td>
                <td className="px-4 py-3">{r.created_by_name || '—'}</td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
