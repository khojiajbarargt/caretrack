const express = require('express');
const authRequired = require('../middleware/authRequired');
const requireAdmin = require('../middleware/requireAdmin');
const { getStats } = require('../controllers/statsController');

const router = express.Router();

router.get('/', authRequired, requireAdmin, getStats);

module.exports = router;
