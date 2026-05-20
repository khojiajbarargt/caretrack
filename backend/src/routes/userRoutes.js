const express = require('express');
const { body } = require('express-validator');
const authRequired = require('../middleware/authRequired');
const requireAdmin = require('../middleware/requireAdmin');
const { listUsers, createUser, deleteUser } = require('../controllers/userController');

const router = express.Router();

const userRules = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .isIn(['admin', 'clinician', 'receptionist'])
    .withMessage('Valid role is required'),
  body('full_name').trim().notEmpty().withMessage('Full name is required'),
];

router.get('/', authRequired, requireAdmin, listUsers);
router.post('/', authRequired, requireAdmin, userRules, createUser);
router.delete('/:id', authRequired, requireAdmin, deleteUser);

module.exports = router;
