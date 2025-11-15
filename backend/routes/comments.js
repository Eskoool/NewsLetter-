const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');

router.get('/post/:postId', commentController.getComments);
router.post('/post/:postId', authenticate, commentController.createComment);
router.delete('/:id', authenticate, commentController.deleteComment);

module.exports = router;
