const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get } = require('../data/db');
const { JWT_SECRET } = require('../middleware/authRequired');

async function login(req, res) {
  try {
    const { username, password } = req.body;
    const user = await get('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.user_id, role: user.role }, JWT_SECRET, {
      expiresIn: '8h',
    });

    res.json({
      token,
      user: {
        id: user.user_id,
        username: user.username,
        role: user.role,
        full_name: user.full_name,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { login };
