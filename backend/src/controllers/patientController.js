const { validationResult } = require('express-validator');
const { all, get, run } = require('../data/db');

async function listPatients(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const offset = (page - 1) * limit;
    const { search } = req.query;

    let where = '';
    const params = [];
    if (search) {
      where = ` WHERE p.first_name LIKE ? OR p.last_name LIKE ?
        OR (p.first_name || ' ' || p.last_name) LIKE ?`;
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    const countRow = await get(
      `SELECT COUNT(*) as total FROM patients p${where}`,
      params
    );

    const patients = await all(
      `SELECT p.*, d.first_name as doctor_first_name, d.last_name as doctor_last_name
       FROM patients p
       JOIN doctors d ON p.doctor_id = d.doctor_id
       ${where}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data: patients,
      pagination: {
        page,
        limit,
        total: countRow.total,
        totalPages: Math.ceil(countRow.total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createPatient(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { first_name, last_name, date_of_birth, gender, email, phone, address, doctor_id } =
      req.body;

    const doctor = await get('SELECT doctor_id FROM doctors WHERE doctor_id = ?', [doctor_id]);
    if (!doctor) {
      return res.status(400).json({ message: 'Invalid doctor_id' });
    }

    const result = await run(
      `INSERT INTO patients (first_name, last_name, date_of_birth, gender, email, phone, address, doctor_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        first_name,
        last_name,
        date_of_birth,
        gender,
        email || null,
        phone || null,
        address || null,
        doctor_id,
      ]
    );

    const patient = await get('SELECT * FROM patients WHERE patient_id = ?', [result.lastID]);
    res.status(201).json(patient);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getPatient(req, res) {
  try {
    const patient = await get(
      `SELECT p.*, d.doctor_id, d.first_name as doctor_first_name, d.last_name as doctor_last_name,
              d.specialty as doctor_specialty, d.department as doctor_department
       FROM patients p
       JOIN doctors d ON p.doctor_id = d.doctor_id
       WHERE p.patient_id = ?`,
      [req.params.id]
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const diseases = await all(
      'SELECT * FROM diseases WHERE patient_id = ? ORDER BY created_at DESC',
      [req.params.id]
    );

    res.json({ ...patient, diseases });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updatePatient(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const existing = await get('SELECT * FROM patients WHERE patient_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const {
      first_name,
      last_name,
      date_of_birth,
      gender,
      email,
      phone,
      address,
      doctor_id,
    } = req.body;

    if (doctor_id) {
      const doctor = await get('SELECT doctor_id FROM doctors WHERE doctor_id = ?', [doctor_id]);
      if (!doctor) {
        return res.status(400).json({ message: 'Invalid doctor_id' });
      }
    }

    await run(
      `UPDATE patients SET first_name = ?, last_name = ?, date_of_birth = ?, gender = ?,
       email = ?, phone = ?, address = ?, doctor_id = ? WHERE patient_id = ?`,
      [
        first_name ?? existing.first_name,
        last_name ?? existing.last_name,
        date_of_birth ?? existing.date_of_birth,
        gender ?? existing.gender,
        email ?? existing.email,
        phone ?? existing.phone,
        address ?? existing.address,
        doctor_id ?? existing.doctor_id,
        req.params.id,
      ]
    );

    const patient = await get('SELECT * FROM patients WHERE patient_id = ?', [req.params.id]);
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deletePatient(req, res) {
  try {
    const existing = await get('SELECT * FROM patients WHERE patient_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    await run('DELETE FROM diseases WHERE patient_id = ?', [req.params.id]);
    await run('DELETE FROM medical_records WHERE patient_id = ?', [req.params.id]);
    await run('DELETE FROM patients WHERE patient_id = ?', [req.params.id]);
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  listPatients,
  createPatient,
  getPatient,
  updatePatient,
  deletePatient,
};
