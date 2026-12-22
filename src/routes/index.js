const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const genreRoutes = require('./genreRoutes');
const gameRoutes = require('./gameRoutes');
const playLogRoutes = require('./playLogRoutes');
const progressNoteRoutes = require('./progressNoteRoutes');
const reviewRoutes = require('./reviewRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PlayLog API berjalan dengan baik.',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/genres', genreRoutes);
router.use('/games', gameRoutes);
router.use('/play-logs', playLogRoutes);
router.use('/progress-notes', progressNoteRoutes);
router.use('/reviews', reviewRoutes);

module.exports = router;
