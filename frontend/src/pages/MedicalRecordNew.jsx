import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

export default function MedicalRecordNew() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient_id: '', date: '', notes: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    api.get('/patients?page=1&limit=100').then((res) => setPatients(res.data || []));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.post('/medical-records', {
        ...form,
        patient_id: parseInt(form.patient_id, 10),
      });
      toast.success('Medical record created');
      navigate('/medical-records');
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Failed to create record');
      }
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add Medical Record</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium">Patient</label>
          <select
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
        <div>
          <label className="mb-1 block text-sm font-medium">Date</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full rounded border px-3 py-2"
            required
          />
          <FieldError name="date" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded border px-3 py-2"
            rows={4}
            required
          />
          <FieldError name="notes" errors={fieldErrors} />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Create Record
        </button>
      </form>
    </div>
  );
}
