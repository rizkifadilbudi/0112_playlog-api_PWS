const express = require('express');
const genreController = require('../controllers/genreController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  genreIdParamValidator,
  createGenreValidator,
  updateGenreValidator,
} = require('../validators/genreValidator');

const router = express.Router();

// Public Read & Search
router.get('/', genreController.getAllGenres);
router.get('/:id', genreIdParamValidator, validate, genreController.getGenreById);

// Admin Write
router.post(
  '/',
  authenticate,
  authorize('admin'),
  createGenreValidator,
  validate,
  genreController.createGenre
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  updateGenreValidator,
  validate,
  genreController.updateGenre
);
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  genreIdParamValidator,
  validate,
  genreController.deleteGenre
);

module.exports = router;
