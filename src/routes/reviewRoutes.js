const express = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  reviewIdParamValidator,
  createReviewValidator,
  updateReviewValidator,
} = require('../validators/reviewValidator');

const router = express.Router();

// Public Read & Search
router.get('/', reviewController.getAllReviews);
router.get('/:id', reviewIdParamValidator, validate, reviewController.getReviewById);

// Authenticated Write & Delete (owner / admin moderation)
router.post('/', authenticate, createReviewValidator, validate, reviewController.createReview);
router.put('/:id', authenticate, updateReviewValidator, validate, reviewController.updateReview);
router.delete('/:id', authenticate, reviewIdParamValidator, validate, reviewController.deleteReview);

module.exports = router;
