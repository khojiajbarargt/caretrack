const express = require('express');
const { body } = require('express-validator');
const authRequired = require('../middleware/authRequired');
const requireAdmin = require('../middleware/requireAdmin');
const requireClinical = require('../middleware/requireClinical');
const {
  listDoctors,
  createDoctor,
  getDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');

const router = express.Router();

const doctorRules = [
  body('first_name').trim().notEmpty().withMessage('First name is required'),
  body('last_name').trim().notEmpty().withMessage('Last name is required'),
  body('specialty').trim().notEmpty().withMessage('Specialty is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
];

router.get('/', authRequired, requireClinical, listDoctors);
router.post('/', authRequired, requireAdmin, doctorRules, createDoctor);
router.get('/:id', authRequired, requireClinical, getDoctor);
router.patch('/:id', authRequired, requireAdmin, doctorRules, updateDoctor);
router.delete('/:id', authRequired, requireAdmin, deleteDoctor);

module.exports = router;
