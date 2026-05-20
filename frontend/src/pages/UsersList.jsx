import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { mapFieldErrors, FieldError } from '../utils/fieldErrors';

const roleBadge = {
  admin: 'bg-purple-100 text-purple-800',
  clinician: 'bg-blue-100 text-blue-800',
  receptionist: 'bg-gray-100 text-gray-800',
};

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'receptionist',
    full_name: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});

  const loadUsers = () => {
    api.get('/users').then(setUsers).catch(() => toast.error('Failed to load users'));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (id, username) => {
    if (!window.confirm(`Delete user ${username}?`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    try {
      await api.post('/users', form);
      toast.success('User created');
      setForm({ username: '', password: '', role: 'receptionist', full_name: '' });
      setShowForm(false);
      loadUsers();
    } catch (err) {
      if (err.status === 422 && err.data?.errors) {
        setFieldErrors(mapFieldErrors(err.data.errors));
      } else {
        toast.error(err.message || 'Failed to create user');
      }
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Users</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Add User
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mb-6 max-w-lg space-y-4 rounded-lg bg-white p-6 shadow">
          <div>
            <label className="mb-1 block text-sm font-medium">Username</label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full rounded border px-3 py-2"
              required
            />
            <FieldError name="username" errors={fieldErrors} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded border px-3 py-2"
              required
            />
            <FieldError name="password" errors={fieldErrors} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Full name</label>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded border px-3 py-2"
              required
            />
            <FieldError name="full_name" errors={fieldErrors} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded border px-3 py-2"
            >
              <option value="admin">Admin</option>
              <option value="clinician">Clinician</option>
              <option value="receptionist">Receptionist</option>
            </select>
            <FieldError name="role" errors={fieldErrors} />
          </div>
          <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
            Create User
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg bg-white shadow">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Full Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.user_id} className="border-b">
                <td className="px-4 py-3">{u.username}</td>
                <td className="px-4 py-3">{u.full_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      roleBadge[u.role] || roleBadge.receptionist
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(u.user_id, u.username)}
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
