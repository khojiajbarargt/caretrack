import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

export default function DiseaseNew() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({
    patient_id: searchParams.get('patient_id') || '',
    icd_code: '',
    icd_description: '',
    severity: 'Mild',
    notes: '',
  });
  const [icdQuery, setIcdQuery] = useState('');
  const [icdResults, setIcdResults] = useState([]);
  const [showIcdDropdown, setShowIcdDropdown] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    api.get('/patients?page=1&limit=100').then((res) => setPatients(res.data || []));
  }, []);

  useEffect(() => {
    if (icdQuery.length < 2) {
      setIcdResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/diseases/lookup?q=${encodeURIComponent(icdQuery)}`)
        .then(setIcdResults)
        .catch(() => setIcdResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [icdQuery]);

  const selectIcd = (item) => {
    setForm({ ...form, icd_code: item.code, icd_description: item.description });
    setIcdQuery(`${item.code} — ${item.description}`);
    setShowIcdDropdown(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.post('/diseases', {
        ...form,
        patient_id: parseInt(form.patient_id, 10),
      });
      toast.success('Diagnosis created');
      if (form.patient_id) {
        navigate(`/patients/${form.patient_id}`);
      } else {
        navigate('/diseases');
      }
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Failed to create diagnosis');
      }
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Create Diagnosis</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium">Patient</label>
          <select
            name="patient_id"
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            className="w-full rounded border px-3 py-2"
            required
          >
            <option value="">Select patient</option>
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.first_name} {p.last_name}
              </option>
            ))}
          </select>
          <FieldError name="patient_id" errors={fieldErrors} />
        </div>

        <div className="relative">
          <label className="mb-1 block text-sm font-medium">ICD code lookup</label>
          <input
            type="text"
            value={icdQuery}
            onChange={(e) => {
              setIcdQuery(e.target.value);
              setShowIcdDropdown(true);
            }}
            onFocus={() => setShowIcdDropdown(true)}
            className="w-full rounded border px-3 py-2"
            placeholder="Search ICD code or description"
          />
          <p className="mt-1 text-xs text-gray-500">Type at least 2 characters to search</p>
          {showIcdDropdown && icdResults.length > 0 && (
            <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded border bg-white shadow">
              {icdResults.map((item) => (
                <li key={item.code}>
                  <button
                    type="button"
                    onClick={() => selectIcd(item)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50"
                  >
                    {item.code} — {item.description}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <FieldError name="icd_code" errors={fieldErrors} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Severity</label>
          <select
            name="severity"
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="w-full rounded border px-3 py-2"
          >
            <option value="Mild">Mild</option>
            <option value="Moderate">Moderate</option>
            <option value="Severe">Severe</option>
            <option value="Critical">Critical</option>
          </select>
          <FieldError name="severity" errors={fieldErrors} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded border px-3 py-2"
            rows={3}
          />
        </div>

        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Create Diagnosis
        </button>
      </form>
    </div>
  );
}
