const express = require('express');
const { body } = require('express-validator');
const authRequired = require('../middleware/authRequired');
const requireAdmin = require('../middleware/requireAdmin');
const requireClinical = require('../middleware/requireClinical');
const {
  listPatients,
  createPatient,
  getPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');

const router = express.Router();

const patientRules = [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('date_of_birth').isDate().withMessage('Valid date of birth is required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender is required'),
  body('doctor_id').isInt({ min: 1 }).withMessage('Doctor is required'),
];

router.get('/', authRequired, listPatients);
router.post('/', authRequired, requireClinical, patientRules, createPatient);
router.get('/:id', authRequired, getPatient);
router.patch('/:id', authRequired, requireClinical, patientRules, updatePatient);
router.delete('/:id', authRequired, requireAdmin, deletePatient);

module.exports = router;
