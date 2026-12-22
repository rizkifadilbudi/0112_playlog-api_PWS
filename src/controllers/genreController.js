const { Op } = require('sequelize');
const { Genre, Game } = require('../models');
const AppError = require('../utils/AppError');
const { sendSuccess, asyncHandler, slugify } = require('../utils/response');

const getAllGenres = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { slug: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const genres = await Genre.findAll({
    where,
    order: [['name', 'ASC']],
  });

  return sendSuccess(res, 200, 'Daftar genre berhasil diambil.', genres);
});

const getGenreById = asyncHandler(async (req, res, next) => {
  const genre = await Genre.findByPk(req.params.id, {
    include: [
      {
        model: Game,
        as: 'games',
        attributes: ['id', 'title', 'developer', 'platform', 'release_year', 'cover_url'],
        through: { attributes: [] },
      },
    ],
  });

  if (!genre) {
    return next(new AppError('Genre tidak ditemukan.', 404));
  }

  return sendSuccess(res, 200, 'Detail genre berhasil diambil.', genre);
});

const createGenre = asyncHandler(async (req, res) => {
  const { name, slug } = req.body;
  const finalSlug = slug || slugify(name);

  const genre = await Genre.create({
    name,
    slug: finalSlug,
  });

  return sendSuccess(res, 201, 'Genre berhasil ditambahkan.', genre);
});

const updateGenre = asyncHandler(async (req, res, next) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) {
    return next(new AppError('Genre tidak ditemukan.', 404));
  }

  const { name, slug } = req.body;
  if (name !== undefined) {
    genre.name = name;
    if (slug === undefined) {
      genre.slug = slugify(name);
    }
  }
  if (slug !== undefined) {
    genre.slug = slug;
  }

  await genre.save();

  return sendSuccess(res, 200, 'Genre berhasil diperbarui.', genre);
});

const deleteGenre = asyncHandler(async (req, res, next) => {
  const genre = await Genre.findByPk(req.params.id);
  if (!genre) {
    return next(new AppError('Genre tidak ditemukan.', 404));
  }

  await genre.destroy();

  return sendSuccess(res, 200, 'Genre berhasil dihapus.');
});

module.exports = {
  getAllGenres,
  getGenreById,
  createGenre,
  updateGenre,
  deleteGenre,
};
