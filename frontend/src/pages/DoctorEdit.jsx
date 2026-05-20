import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

export default function DoctorEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    api.get(`/doctors/${id}`).then((d) =>
      setForm({
        first_name: d.first_name,
        last_name: d.last_name,
        specialty: d.specialty,
        department: d.department,
        email: d.email,
        phone: d.phone || '',
      })
    );
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.patch(`/doctors/${id}`, form);
      toast.success('Doctor updated');
      navigate(`/doctors/${id}`);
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
      <h1 className="mb-6 text-2xl font-bold">Edit Doctor</h1>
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
          Save Changes
        </button>
      </form>
    </div>
  );
}
