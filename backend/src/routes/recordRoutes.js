const express = require('express');
const { body } = require('express-validator');
const authRequired = require('../middleware/authRequired');
const requireClinical = require('../middleware/requireClinical');
const { listRecords, createRecord } = require('../controllers/recordController');

const router = express.Router();

const recordRules = [
  body('patient_id').isInt({ min: 1 }).withMessage('Patient is required'),
  body('date').isDate().withMessage('Valid date is required'),
  body('notes').trim().notEmpty().withMessage('Notes are required'),
];

router.get('/', authRequired, requireClinical, listRecords);
router.post('/', authRequired, requireClinical, recordRules, createRecord);

module.exports = router;
