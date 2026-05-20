import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import SeverityBadge from '../components/SeverityBadge';

export default function DiseasesList() {
  const [diseases, setDiseases] = useState([]);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (severity) params.set('severity', severity);
    const qs = params.toString() ? `?${params}` : '';
    const data = await api.get(`/diseases${qs}`);
    setDiseases(data);
  };

  useEffect(() => {
    load().catch(() => toast.error('Failed to load diagnoses'));
  }, [search, severity]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this diagnosis?')) return;
    try {
      await api.delete(`/diseases/${id}`);
      toast.success('Diagnosis deleted');
      load();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Diagnoses</h1>
        <Link
          to="/diseases/new"
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Create Diagnosis
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded border px-3 py-2"
        />
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          className="rounded border px-3 py-2"
        >
          <option value="">All severities</option>
          <option value="Mild">Mild</option>
          <option value="Moderate">Moderate</option>
          <option value="Severe">Severe</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Patient Name</th>
              <th className="px-4 py-3">ICD Code</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {diseases.map((d) => (
              <tr key={d.disease_id} className="border-b">
                <td className="px-4 py-3">
                  <Link to={`/patients/${d.patient_id}`} className="text-blue-600 hover:underline">
                    {d.patient_first_name} {d.patient_last_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{d.icd_code}</td>
                <td className="px-4 py-3">{d.icd_description}</td>
                <td className="px-4 py-3">
                  <SeverityBadge severity={d.severity} />
                </td>
                <td className="px-4 py-3">{d.notes || '—'}</td>
                <td className="px-4 py-3">
                  {d.created_at ? new Date(d.created_at).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3 space-x-2">
                  <Link to={`/diseases/${d.disease_id}/edit`} className="text-blue-600 hover:underline">
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(d.disease_id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
