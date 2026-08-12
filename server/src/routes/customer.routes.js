const { Router } = require('express');
const authenticate = require('../middleware/auth');
const { listCustomers } = require('../controllers/customerController');

const router = Router();

router.get('/', authenticate, listCustomers);

module.exports = router;
