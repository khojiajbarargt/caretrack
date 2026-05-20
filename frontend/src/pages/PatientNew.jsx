import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

const initial = {
  first_name: '',
  last_name: '',
  date_of_birth: '',
  gender: 'Male',
  email: '',
  phone: '',
  address: '',
  doctor_id: '',
};

export default function PatientNew() {
  const [form, setForm] = useState(initial);
  const [doctors, setDoctors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/doctors').then(setDoctors).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      const payload = { ...form, doctor_id: parseInt(form.doctor_id, 10) };
      await api.post('/patients', payload);
      toast.success('Patient created');
      navigate('/patients');
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Failed to create patient');
      }
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add Patient</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium">First name</label>
          <input name="first_name" value={form.first_name} onChange={handleChange} className="w-full rounded border px-3 py-2" required />
          <FieldError name="first_name" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Last name</label>
          <input name="last_name" value={form.last_name} onChange={handleChange} className="w-full rounded border px-3 py-2" required />
          <FieldError name="last_name" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Date of birth</label>
          <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className="w-full rounded border px-3 py-2" required />
          <FieldError name="date_of_birth" errors={fieldErrors} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Gender</label>
          <select name="gender" value={form.gender} onChange={handleChange} className="w-full rounded border px-3 py-2">
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <FieldError name="gender" errors={fieldErrors} />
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
            <option value="">Select doctor</option>
            {doctors.map((d) => (
              <option key={d.doctor_id} value={d.doctor_id}>
                Dr {d.first_name} {d.last_name} — {d.specialty}
              </option>
            ))}
          </select>
          <FieldError name="doctor_id" errors={fieldErrors} />
        </div>
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Create Patient
        </button>
      </form>
    </div>
  );
}
