const express = require('express');
const gameController = require('../controllers/gameController');
const { authenticate, authorize } = require('../middlewares/auth');
const { uploadCover } = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const {
  gameIdParamValidator,
  createGameValidator,
  updateGameValidator,
} = require('../validators/gameValidator');

const router = express.Router();

// Public Read & Search
router.get('/', gameController.getAllGames);
router.get('/:id', gameIdParamValidator, validate, gameController.getGameById);

// Admin Write (with optional cover upload via Multer)
router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadCover,
  createGameValidator,
  validate,
  gameController.createGame
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadCover,
  updateGameValidator,
  validate,
  gameController.updateGame
);
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  gameIdParamValidator,
  validate,
  gameController.deleteGame
);

module.exports = router;
