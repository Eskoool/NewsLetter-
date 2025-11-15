const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const { authenticate, isAdmin } = require('../middleware/auth');

router.post('/subscribe', subscriptionController.subscribe);
router.post('/confirm', subscriptionController.confirmSubscription);
router.post('/unsubscribe', subscriptionController.unsubscribe);
router.get('/', authenticate, isAdmin, subscriptionController.getSubscribers);

module.exports = router;
