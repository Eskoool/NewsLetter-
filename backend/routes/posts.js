const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { authenticate, isAdmin } = require('../middleware/auth');

// Rutas públicas
router.get('/', postController.getPosts);
router.get('/:id', postController.getPostById);

// Rutas protegidas (solo admin)
router.post('/', authenticate, isAdmin, postController.createPost);
router.put('/:id', authenticate, isAdmin, postController.updatePost);
router.delete('/:id', authenticate, isAdmin, postController.deletePost);

module.exports = router;
