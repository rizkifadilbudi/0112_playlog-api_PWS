const express = require('express');
const progressNoteController = require('../controllers/progressNoteController');
const { authenticate } = require('../middlewares/auth');
const { uploadScreenshot } = require('../middlewares/upload');
const validate = require('../middlewares/validate');
const {
  progressNoteIdParamValidator,
  createProgressNoteValidator,
  updateProgressNoteValidator,
} = require('../validators/progressNoteValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', progressNoteController.getMyProgressNotes);
router.get('/:id', progressNoteIdParamValidator, validate, progressNoteController.getProgressNoteById);
router.post(
  '/',
  uploadScreenshot,
  createProgressNoteValidator,
  validate,
  progressNoteController.createProgressNote
);
router.put(
  '/:id',
  uploadScreenshot,
  updateProgressNoteValidator,
  validate,
  progressNoteController.updateProgressNote
);
router.delete(
  '/:id',
  progressNoteIdParamValidator,
  validate,
  progressNoteController.deleteProgressNote
);

module.exports = router;
