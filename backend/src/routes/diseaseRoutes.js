const express = require('express');
const { body } = require('express-validator');
const authRequired = require('../middleware/authRequired');
const requireClinical = require('../middleware/requireClinical');
const {
  listDiseases,
  lookupIcd,
  createDisease,
  updateDisease,
  deleteDisease,
} = require('../controllers/diseaseController');

const router = express.Router();

const diseaseRules = [
  body('icd_code').trim().notEmpty().withMessage('ICD code is required'),
  body('icd_description').trim().notEmpty().withMessage('ICD description is required'),
  body('severity')
    .isIn(['Mild', 'Moderate', 'Severe', 'Critical'])
    .withMessage('Valid severity is required'),
  body('patient_id').isInt({ min: 1 }).withMessage('Patient is required'),
];

router.get('/lookup', authRequired, requireClinical, lookupIcd);
router.get('/', authRequired, requireClinical, listDiseases);
router.post('/', authRequired, requireClinical, diseaseRules, createDisease);
router.patch('/:id', authRequired, requireClinical, diseaseRules, updateDisease);
router.delete('/:id', authRequired, requireClinical, deleteDisease);

module.exports = router;
