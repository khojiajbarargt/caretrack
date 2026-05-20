const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../data/caretrack.db');
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

require('../data/db');

const { run, get } = require('../data/db');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function seed() {
  await delay(300);

  const users = [
    { username: 'admin', password: 'admin123', role: 'admin', full_name: 'Admin User' },
    {
      username: 'clinician1',
      password: 'clinic123',
      role: 'clinician',
      full_name: 'Dr Sarah Jones',
    },
    {
      username: 'clinician2',
      password: 'clinic456',
      role: 'clinician',
      full_name: 'Dr Mark Webb',
    },
    {
      username: 'receptionist1',
      password: 'recept123',
      role: 'receptionist',
      full_name: 'Reception Staff',
    },
  ];

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await run(
      'INSERT INTO users (username, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      [u.username, hash, u.role, u.full_name]
    );
  }

  const doctors = [
    {
      first_name: 'James',
      last_name: 'Carter',
      specialty: 'Cardiology',
      department: 'Outpatient',
      email: 'james.carter@caretrack.com',
    },
    {
      first_name: 'Priya',
      last_name: 'Sharma',
      specialty: 'Neurology',
      department: 'Specialist',
      email: 'priya.sharma@caretrack.com',
    },
    {
      first_name: 'Tom',
      last_name: 'Bradley',
      specialty: 'General Practice',
      department: 'Outpatient',
      email: 'tom.bradley@caretrack.com',
    },
  ];

  for (const d of doctors) {
    await run(
      `INSERT INTO doctors (first_name, last_name, specialty, department, email)
       VALUES (?, ?, ?, ?, ?)`,
      [d.first_name, d.last_name, d.specialty, d.department, d.email]
    );
  }

  const patients = [
    {
      first_name: 'John',
      last_name: 'Smith',
      date_of_birth: '1985-03-12',
      gender: 'Male',
      doctor_id: 1,
    },
    {
      first_name: 'Emma',
      last_name: 'Wilson',
      date_of_birth: '1990-07-24',
      gender: 'Female',
      doctor_id: 1,
    },
    {
      first_name: 'Ali',
      last_name: 'Hassan',
      date_of_birth: '1978-11-05',
      gender: 'Male',
      doctor_id: 2,
    },
    {
      first_name: 'Fatima',
      last_name: 'Malik',
      date_of_birth: '2000-01-30',
      gender: 'Female',
      doctor_id: 2,
    },
    {
      first_name: 'George',
      last_name: 'Turner',
      date_of_birth: '1965-09-18',
      gender: 'Male',
      doctor_id: 3,
    },
  ];

  for (const p of patients) {
    await run(
      `INSERT INTO patients (first_name, last_name, date_of_birth, gender, doctor_id)
       VALUES (?, ?, ?, ?, ?)`,
      [p.first_name, p.last_name, p.date_of_birth, p.gender, p.doctor_id]
    );
  }

  const diseases = [
    { icd_code: 'I10', icd_description: 'Hypertension', severity: 'Severe', patient_id: 1 },
    { icd_code: 'E11', icd_description: 'Type 2 Diabetes', severity: 'Moderate', patient_id: 1 },
    { icd_code: 'G43', icd_description: 'Migraine', severity: 'Mild', patient_id: 3 },
    {
      icd_code: 'I25',
      icd_description: 'Chronic Ischaemic Heart Disease',
      severity: 'Critical',
      patient_id: 2,
    },
    { icd_code: 'J45', icd_description: 'Asthma', severity: 'Moderate', patient_id: 5 },
    { icd_code: 'F32', icd_description: 'Depressive Episode', severity: 'Moderate', patient_id: 4 },
    { icd_code: 'M54', icd_description: 'Dorsalgia', severity: 'Mild', patient_id: 5 },
    { icd_code: 'G47', icd_description: 'Sleep Disorders', severity: 'Mild', patient_id: 3 },
  ];

  for (const d of diseases) {
    await run(
      `INSERT INTO diseases (icd_code, icd_description, severity, patient_id)
       VALUES (?, ?, ?, ?)`,
      [d.icd_code, d.icd_description, d.severity, d.patient_id]
    );
  }

  const records = [
    {
      patient_id: 1,
      date: '2024-01-15',
      notes: 'Patient presented with elevated BP. Prescribed medication adjusted.',
      created_by: 2,
    },
    {
      patient_id: 3,
      date: '2024-02-10',
      notes: 'Follow-up for migraine management. Symptoms improving.',
      created_by: 2,
    },
    {
      patient_id: 2,
      date: '2024-03-05',
      notes: 'Cardiac review completed. ECG results normal.',
      created_by: 3,
    },
  ];

  for (const r of records) {
    await run(
      `INSERT INTO medical_records (patient_id, date, notes, created_by)
       VALUES (?, ?, ?, ?)`,
      [r.patient_id, r.date, r.notes, r.created_by]
    );
  }

  const counts = {
    users: (await get('SELECT COUNT(*) as c FROM users')).c,
    doctors: (await get('SELECT COUNT(*) as c FROM doctors')).c,
    patients: (await get('SELECT COUNT(*) as c FROM patients')).c,
    diseases: (await get('SELECT COUNT(*) as c FROM diseases')).c,
    records: (await get('SELECT COUNT(*) as c FROM medical_records')).c,
  };

  console.log('Database initialized successfully:', counts);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Init failed:', err);
  process.exit(1);
});
