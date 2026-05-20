const { get } = require('../data/db');

async function getStats(req, res) {
  try {
    const totalDoctors = (await get('SELECT COUNT(*) as count FROM doctors')).count;
    const totalPatients = (await get('SELECT COUNT(*) as count FROM patients')).count;
    const totalDiagnoses = (await get('SELECT COUNT(*) as count FROM diseases')).count;
    const totalRecords = (await get('SELECT COUNT(*) as count FROM medical_records')).count;

    res.json({ totalDoctors, totalPatients, totalDiagnoses, totalRecords });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getStats };
