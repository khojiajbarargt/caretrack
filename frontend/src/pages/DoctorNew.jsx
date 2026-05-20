import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

const initial = {
  first_name: '',
  last_name: '',
  specialty: '',
  department: '',
  email: '',
  phone: '',
};

export default function DoctorNew() {
  const [form, setForm] = useState(initial);
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.post('/doctors', form);
      toast.success('Doctor created');
      navigate('/doctors');
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Failed to create doctor');
      }
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add Doctor</h1>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
        {['first_name', 'last_name', 'specialty', 'department', 'email', 'phone'].map(
          (field) => (
            <div key={field}>
              <label className="mb-1 block text-sm font-medium capitalize">
                {field.replace('_', ' ')}
              </label>
              <input
                name={field}
                value={form[field]}
                onChange={handleChange}
                className="w-full rounded border px-3 py-2"
                required={field !== 'phone'}
              />
              <FieldError name={field} errors={fieldErrors} />
            </div>
          )
        )}
        <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Create Doctor
        </button>
      </form>
    </div>
  );
}
