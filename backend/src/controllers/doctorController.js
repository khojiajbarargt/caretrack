const { validationResult } = require('express-validator');
const { all, get, run } = require('../data/db');

async function listDoctors(req, res) {
  try {
    const { search } = req.query;
    let sql = 'SELECT * FROM doctors';
    const params = [];

    if (search) {
      sql += ` WHERE first_name LIKE ? OR last_name LIKE ? OR specialty LIKE ?
        OR (first_name || ' ' || last_name) LIKE ?`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY last_name, first_name';
    const doctors = await all(sql, params);
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createDoctor(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { first_name, last_name, specialty, department, email, phone } = req.body;
    const result = await run(
      `INSERT INTO doctors (first_name, last_name, specialty, department, email, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, specialty, department, email, phone || null]
    );
    const doctor = await get('SELECT * FROM doctors WHERE doctor_id = ?', [result.lastID]);
    res.status(201).json(doctor);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: err.message });
  }
}

async function getDoctor(req, res) {
  try {
    const doctor = await get('SELECT * FROM doctors WHERE doctor_id = ?', [req.params.id]);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const patients = await all(
      `SELECT patient_id, first_name, last_name, date_of_birth, gender
       FROM patients WHERE doctor_id = ? ORDER BY last_name`,
      [req.params.id]
    );

    res.json({ ...doctor, patients });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updateDoctor(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const existing = await get('SELECT * FROM doctors WHERE doctor_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const { first_name, last_name, specialty, department, email, phone } = req.body;
    await run(
      `UPDATE doctors SET first_name = ?, last_name = ?, specialty = ?, department = ?,
       email = ?, phone = ? WHERE doctor_id = ?`,
      [
        first_name ?? existing.first_name,
        last_name ?? existing.last_name,
        specialty ?? existing.specialty,
        department ?? existing.department,
        email ?? existing.email,
        phone ?? existing.phone,
        req.params.id,
      ]
    );

    const doctor = await get('SELECT * FROM doctors WHERE doctor_id = ?', [req.params.id]);
    res.json(doctor);
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: err.message });
  }
}

async function deleteDoctor(req, res) {
  try {
    const existing = await get('SELECT * FROM doctors WHERE doctor_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    await run('DELETE FROM doctors WHERE doctor_id = ?', [req.params.id]);
    res.json({ message: 'Doctor deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  listDoctors,
  createDoctor,
  getDoctor,
  updateDoctor,
  deleteDoctor,
};
