const express = require('express');
const router = express.Router();
const voteController = require('../controllers/voteController');
const { authenticate } = require('../middleware/auth');

router.post('/post/:postId', authenticate, voteController.vote);
router.get('/post/:postId', voteController.getVotes);

module.exports = router;
