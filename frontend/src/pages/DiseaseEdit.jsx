import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

export default function DiseaseEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    Promise.all([
      api.get('/diseases'),
      api.get('/patients?page=1&limit=100'),
    ]).then(([diseases, patientRes]) => {
      const disease = diseases.find((d) => String(d.disease_id) === String(id));
      if (disease) {
        setForm({
          patient_id: String(disease.patient_id),
          icd_code: disease.icd_code,
          icd_description: disease.icd_description,
          severity: disease.severity,
          notes: disease.notes || '',
        });
      }
      setPatients(patientRes.data || []);
    });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.patch(`/diseases/${id}`, {
        ...form,
        patient_id: parseInt(form.patient_id, 10),
      });
      toast.success('Diagnosis updated');
      navigate('/diseases');
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Update failed');
      }
    }
  };

  if (!form) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Edit Diagnosis</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium">Patient</label>
          <select
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            className="w-full rounded border px-3 py-2"
            required
          >
            {patients.map((p) => (
              <option key={p.patient_id} value={p.patient_id}>
                {p.first_name} {p.last_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">ICD code</label>
          <input
            value={form.icd_code}
            onChange={(e) => setForm({ ...form, icd_code: e.target.value })}
            className="w-full rounded border px-3 py-2"
            required
          />
          <FieldError name="icd_code" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <input
            value={form.icd_description}
            onChange={(e) => setForm({ ...form, icd_description: e.target.value })}
            className="w-full rounded border px-3 py-2"
            required
          />
          <FieldError name="icd_description" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Severity</label>
          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="w-full rounded border px-3 py-2"
          >
            <option value="Mild">Mild</option>
            <option value="Moderate">Moderate</option>
            <option value="Severe">Severe</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded border px-3 py-2"
            rows={3}
          />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Save Changes
        </button>
      </form>
    </div>
  );
}
