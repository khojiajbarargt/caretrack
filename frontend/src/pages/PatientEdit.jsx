import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

export default function PatientEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    Promise.all([api.get(`/patients/${id}`), api.get('/doctors')]).then(([patient, docs]) => {
      setForm({
        first_name: patient.first_name,
        last_name: patient.last_name,
        date_of_birth: patient.date_of_birth,
        gender: patient.gender,
        email: patient.email || '',
        phone: patient.phone || '',
        address: patient.address || '',
        doctor_id: String(patient.doctor_id),
      });
      setDoctors(docs);
    });
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      const payload = { ...form, doctor_id: parseInt(form.doctor_id, 10) };
      await api.patch(`/patients/${id}`, payload);
      toast.success('Patient updated');
      navigate(`/patients/${id}`);
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Update failed');
      }
    }
  };

  if (!form) return <p className="text-gray-500">Loading...</p>;

  const fields = [
    { name: 'first_name', label: 'First name', type: 'text', required: true },
    { name: 'last_name', label: 'Last name', type: 'text', required: true },
    { name: 'date_of_birth', label: 'Date of birth', type: 'date', required: true },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Edit Patient</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="mb-1 block text-sm font-medium">{f.label}</label>
            <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              className="w-full rounded border px-3 py-2"
              required={f.required}
            />
            <FieldError name={f.name} errors={fieldErrors} />
          </div>
        ))}
        <div>
          <label className="mb-1 block text-sm font-medium">Gender</label>
          <select name="gender" value={form.gender} onChange={handleChange} className="w-full rounded border px-3 py-2">
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Phone</label>
          <input name="phone" value={form.phone} onChange={handleChange} className="w-full rounded border px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Address</label>
          <textarea name="address" value={form.address} onChange={handleChange} className="w-full rounded border px-3 py-2" rows={2} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Assigned doctor</label>
          <select name="doctor_id" value={form.doctor_id} onChange={handleChange} className="w-full rounded border px-3 py-2" required>
            {doctors.map((d) => (
              <option key={d.doctor_id} value={d.doctor_id}>
                Dr {d.first_name} {d.last_name}
              </option>
            ))}
          </select>
          <FieldError name="doctor_id" errors={fieldErrors} />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Save Changes
        </button>
      </form>
    </div>
  );
}
