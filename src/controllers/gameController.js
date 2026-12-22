const { Op } = require('sequelize');
const { Game, Genre, Review, User } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler } = require('../utils/response');
const { deleteFileIfExists } = require('../middlewares/upload');

const parseGenreIds = (raw) => {
  if (raw === undefined || raw === null || raw === '') return null;
  if (Array.isArray(raw)) {
    return raw.map((id) => parseInt(id, 10)).filter((id) => !Number.isNaN(id));
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((id) => parseInt(id, 10)).filter((id) => !Number.isNaN(id));
      }
    } catch (_) {
      // Fallback to comma-separated string
    }
    return raw
      .split(',')
      .map((id) => parseInt(id.trim(), 10))
      .filter((id) => !Number.isNaN(id));
  }
  return null;
};

const getAllGames = asyncHandler(async (req, res) => {
  const { search, platform, genre, release_year, page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { developer: { [Op.iLike]: `%${search}%` } },
      { publisher: { [Op.iLike]: `%${search}%` } },
      { platform: { [Op.iLike]: `%${search}%` } },
    ];
  }
  if (platform) {
    where.platform = { [Op.iLike]: `%${platform}%` };
  }
  if (release_year) {
    where.release_year = parseInt(release_year, 10);
  }

  const genreInclude = {
    model: Genre,
    as: 'genres',
    attributes: ['id', 'name', 'slug'],
    through: { attributes: [] },
  };

  if (genre) {
    genreInclude.where = {
      [Op.or]: [
        { slug: { [Op.iLike]: `%${genre}%` } },
        { name: { [Op.iLike]: `%${genre}%` } },
      ],
    };
  }

  const { count, rows } = await Game.findAndCountAll({
    where,
    include: [genreInclude],
    distinct: true,
    order: [['created_at', 'DESC']],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, 200, 'Daftar game berhasil diambil.', rows, {
    total: count,
    page: pageNum,
    limit: limitNum,
    total_pages: Math.ceil(count / limitNum),
  });
});

const getGameById = asyncHandler(async (req, res, next) => {
  const game = await Game.findByPk(req.params.id, {
    include: [
      {
        model: Genre,
        as: 'genres',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
      },
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'username'],
      },
      {
        model: Review,
        as: 'reviews',
        attributes: ['id', 'rating', 'title', 'content', 'is_spoiler', 'created_at'],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'avatar_url'],
          },
        ],
      },
    ],
  });

  if (!game) {
    return next(new AppError('Game tidak ditemukan.', 404));
  }

  const plain = game.get({ plain: true });
  const totalReviews = plain.reviews ? plain.reviews.length : 0;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            plain.reviews.reduce((sum, r) => sum + Number(r.rating), 0) / totalReviews
          ).toFixed(2)
        )
      : null;

  return sendSuccess(res, 200, 'Detail game berhasil diambil.', {
    ...plain,
    stats: {
      total_reviews: totalReviews,
      average_rating: averageRating,
    },
  });
});

const createGame = asyncHandler(async (req, res) => {
  const { title, developer, publisher, platform, release_year, description, genre_ids } = req.body;

  const cover_url = req.file ? `/uploads/covers/${req.file.filename}` : null;

  const game = await Game.create({
    title,
    developer,
    publisher: publisher || null,
    platform,
    release_year: release_year ? parseInt(release_year, 10) : null,
    description: description || null,
    cover_url,
    created_by: req.user.id,
  });

  const parsedGenres = parseGenreIds(genre_ids);
  if (parsedGenres && parsedGenres.length > 0) {
    const validGenres = await Genre.findAll({ where: { id: parsedGenres } });
    await game.setGenres(validGenres);
  }

  const result = await Game.findByPk(game.id, {
    include: [{ model: Genre, as: 'genres', attributes: ['id', 'name', 'slug'], through: { attributes: [] } }],
  });

  return sendSuccess(res, 201, 'Game berhasil ditambahkan ke katalog.', result);
});

const updateGame = asyncHandler(async (req, res, next) => {
  const game = await Game.findByPk(req.params.id);
  if (!game) {
    return next(new AppError('Game tidak ditemukan.', 404));
  }

  const { title, developer, publisher, platform, release_year, description, genre_ids } = req.body;

  if (title !== undefined) game.title = title;
  if (developer !== undefined) game.developer = developer;
  if (publisher !== undefined) game.publisher = publisher;
  if (platform !== undefined) game.platform = platform;
  if (release_year !== undefined) {
    game.release_year = release_year === '' || release_year === null ? null : parseInt(release_year, 10);
  }
  if (description !== undefined) game.description = description;

  if (req.file) {
    if (game.cover_url) {
      deleteFileIfExists(game.cover_url);
    }
    game.cover_url = `/uploads/covers/${req.file.filename}`;
  }

  await game.save();

  const parsedGenres = parseGenreIds(genre_ids);
  if (parsedGenres !== null) {
    const validGenres = await Genre.findAll({ where: { id: parsedGenres } });
    await game.setGenres(validGenres);
  }

  const updated = await Game.findByPk(game.id, {
    include: [{ model: Genre, as: 'genres', attributes: ['id', 'name', 'slug'], through: { attributes: [] } }],
  });

  return sendSuccess(res, 200, 'Data game berhasil diperbarui.', updated);
});

const deleteGame = asyncHandler(async (req, res, next) => {
  const game = await Game.findByPk(req.params.id);
  if (!game) {
    return next(new AppError('Game tidak ditemukan.', 404));
  }

  if (game.cover_url) {
    deleteFileIfExists(game.cover_url);
  }

  await game.destroy();

  return sendSuccess(res, 200, 'Game berhasil dihapus dari katalog.');
});

module.exports = {
  getAllGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
};
