const { validationResult } = require('express-validator');
const { all, get, run } = require('../data/db');

const ICD_CODES = [
  { code: 'I10', description: 'Hypertension' },
  { code: 'E11', description: 'Type 2 Diabetes' },
  { code: 'J45', description: 'Asthma' },
  { code: 'G43', description: 'Migraine' },
  { code: 'I25', description: 'Chronic Ischaemic Heart Disease' },
  { code: 'F32', description: 'Depressive Episode' },
  { code: 'M54', description: 'Dorsalgia' },
  { code: 'G47', description: 'Sleep Disorders' },
  { code: 'K21', description: 'Gastro-oesophageal Reflux' },
  { code: 'N18', description: 'Chronic Kidney Disease' },
  { code: 'E78', description: 'Hyperlipidaemia' },
  { code: 'J18', description: 'Pneumonia' },
  { code: 'A09', description: 'Gastroenteritis' },
  { code: 'I50', description: 'Heart Failure' },
  { code: 'M79', description: 'Fibromyalgia' },
  { code: 'F41', description: 'Anxiety Disorder' },
  { code: 'E03', description: 'Hypothyroidism' },
  { code: 'I63', description: 'Cerebral Infarction' },
  { code: 'C34', description: 'Lung Cancer' },
  { code: 'K57', description: 'Diverticular Disease' },
];

async function listDiseases(req, res) {
  try {
    const { search, severity } = req.query;
    let sql = `
      SELECT d.*, p.first_name as patient_first_name, p.last_name as patient_last_name
      FROM diseases d
      JOIN patients p ON d.patient_id = p.patient_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (d.icd_code LIKE ? OR d.icd_description LIKE ?
        OR p.first_name LIKE ? OR p.last_name LIKE ?
        OR (p.first_name || ' ' || p.last_name) LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term, term);
    }

    if (severity) {
      sql += ' AND d.severity = ?';
      params.push(severity);
    }

    sql += ' ORDER BY d.created_at DESC';
    const diseases = await all(sql, params);
    res.json(diseases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function lookupIcd(req, res) {
  const q = (req.query.q || '').trim().toLowerCase();
  if (q.length < 2) {
    return res.json([]);
  }

  const results = ICD_CODES.filter(
    (item) =>
      item.code.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
  );
  res.json(results);
}

async function createDisease(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { icd_code, icd_description, severity, notes, patient_id } = req.body;

    const patient = await get('SELECT patient_id FROM patients WHERE patient_id = ?', [
      patient_id,
    ]);
    if (!patient) {
      return res.status(400).json({ message: 'Invalid patient_id' });
    }

    const result = await run(
      `INSERT INTO diseases (icd_code, icd_description, severity, notes, patient_id)
       VALUES (?, ?, ?, ?, ?)`,
      [icd_code, icd_description, severity, notes || null, patient_id]
    );

    const disease = await get('SELECT * FROM diseases WHERE disease_id = ?', [result.lastID]);
    res.status(201).json(disease);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updateDisease(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const existing = await get('SELECT * FROM diseases WHERE disease_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Disease not found' });
    }

    const { icd_code, icd_description, severity, notes, patient_id } = req.body;

    await run(
      `UPDATE diseases SET icd_code = ?, icd_description = ?, severity = ?, notes = ?, patient_id = ?
       WHERE disease_id = ?`,
      [
        icd_code ?? existing.icd_code,
        icd_description ?? existing.icd_description,
        severity ?? existing.severity,
        notes ?? existing.notes,
        patient_id ?? existing.patient_id,
        req.params.id,
      ]
    );

    const disease = await get('SELECT * FROM diseases WHERE disease_id = ?', [req.params.id]);
    res.json(disease);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deleteDisease(req, res) {
  try {
    const existing = await get('SELECT * FROM diseases WHERE disease_id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ message: 'Disease not found' });
    }

    await run('DELETE FROM diseases WHERE disease_id = ?', [req.params.id]);
    res.json({ message: 'Disease deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  listDiseases,
  lookupIcd,
  createDisease,
  updateDisease,
  deleteDisease,
};
