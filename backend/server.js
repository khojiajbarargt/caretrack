const express = require('express');
const cors = require('cors');

const authRoutes = require('./src/routes/authRoutes');
const doctorRoutes = require('./src/routes/doctorRoutes');
const patientRoutes = require('./src/routes/patientRoutes');
const diseaseRoutes = require('./src/routes/diseaseRoutes');
const recordRoutes = require('./src/routes/recordRoutes');
const statsRoutes = require('./src/routes/statsRoutes');
const userRoutes = require('./src/routes/userRoutes');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/diseases', diseaseRoutes);
app.use('/api/medical-records', recordRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/users', userRoutes);

app.listen(PORT, () => {
  console.log(`CareTrack API running on http://localhost:${PORT}`);
});
