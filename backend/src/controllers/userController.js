const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { all, get, run } = require('../data/db');

async function listUsers(req, res) {
  try {
    const users = await all(
      'SELECT user_id, username, role, full_name, created_at FROM users ORDER BY username'
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createUser(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { username, password, role, full_name } = req.body;
    const password_hash = await bcrypt.hash(password, 10);

    const result = await run(
      'INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      [username, password_hash, role, full_name]
    );

    const user = await get(
      'SELECT user_id, username, role, full_name, created_at FROM users WHERE user_id = ?',
      [result.lastID]
    );
    res.status(201).json(user);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    res.status(500).json({ message: err.message });
  }
}

async function deleteUser(req, res) {
  try {
    const existing = await get('SELECT * FROM users WHERE user_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (parseInt(req.params.id, 10) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    await run('DELETE FROM users WHERE user_id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { listUsers, createUser, deleteUser };
