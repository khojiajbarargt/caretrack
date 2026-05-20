const { validationResult } = require('express-validator');
const { all, get, run } = require('../data/db');

async function listRecords(req, res) {
  try {
    const records = await all(
      `SELECT mr.*, p.first_name as patient_first_name, p.last_name as patient_last_name,
              u.full_name as created_by_name
       FROM medical_records mr
       JOIN patients p ON mr.patient_id = p.patient_id
       LEFT JOIN users u ON mr.created_by = u.user_id
       ORDER BY mr.date DESC`
    );
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createRecord(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { patient_id, date, notes } = req.body;

    const patient = await get('SELECT patient_id FROM patients WHERE patient_id = ?', [
      patient_id,
    ]);
    if (!patient) {
      return res.status(400).json({ message: 'Invalid patient_id' });
    }

    const result = await run(
      `INSERT INTO medical_records (patient_id, date, notes, created_by)
       VALUES (?, ?, ?, ?)`,
      [patient_id, date, notes, req.user.id]
    );

    const record = await get('SELECT * FROM medical_records WHERE record_id = ?', [
      result.lastID,
    ]);
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { listRecords, createRecord };
