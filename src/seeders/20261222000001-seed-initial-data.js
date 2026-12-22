'use strict';

const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    const gamerPassword = await bcrypt.hash('Gamer123!', 10);

    // 1. Seed Users
    await queryInterface.bulkInsert('users', [
      {
        username: 'admin_playlog',
        email: 'admin@playlog.local',
        password_hash: adminPassword,
        role: 'admin',
        bio: 'Administrator katalog PlayLog API',
        created_at: now,
        updated_at: now,
      },
      {
        username: 'gamer_satu',
        email: 'gamer@playlog.local',
        password_hash: gamerPassword,
        role: 'user',
        bio: 'RPG & Indie game enthusiast',
        created_at: now,
        updated_at: now,
      },
    ]);

    // 2. Seed Genres
    await queryInterface.bulkInsert('genres', [
      { name: 'Action RPG', slug: 'action-rpg', created_at: now, updated_at: now },
      { name: 'Adventure', slug: 'adventure', created_at: now, updated_at: now },
      { name: 'Indie', slug: 'indie', created_at: now, updated_at: now },
      { name: 'Roguelike', slug: 'roguelike', created_at: now, updated_at: now },
      { name: 'Metroidvania', slug: 'metroidvania', created_at: now, updated_at: now },
    ]);

    // 3. Seed Games
    await queryInterface.bulkInsert('games', [
      {
        title: 'Elden Ring',
        developer: 'FromSoftware',
        publisher: 'Bandai Namco',
        platform: 'PC, PS5, Xbox Series X',
        release_year: 2022,
        description: 'Open-world action RPG berlatar Lands Between.',
        created_by: 1,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Hollow Knight',
        developer: 'Team Cherry',
        publisher: 'Team Cherry',
        platform: 'PC, Nintendo Switch, PS4',
        release_year: 2017,
        description: 'Petualangan metroidvania 2D di kerajaan bawah tanah Hallownest.',
        created_by: 1,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Hades',
        developer: 'Supergiant Games',
        publisher: 'Supergiant Games',
        platform: 'PC, Nintendo Switch, PS5',
        release_year: 2020,
        description: 'Roguelike dungeon crawler bertema mitologi Yunani.',
        created_by: 1,
        created_at: now,
        updated_at: now,
      },
    ]);

    // 4. Seed Pivot game_genres
    await queryInterface.bulkInsert('game_genres', [
      { game_id: 1, genre_id: 1 },
      { game_id: 1, genre_id: 2 },
      { game_id: 2, genre_id: 3 },
      { game_id: 2, genre_id: 5 },
      { game_id: 3, genre_id: 3 },
      { game_id: 3, genre_id: 4 },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('game_genres', null, {});
    await queryInterface.bulkDelete('games', null, {});
    await queryInterface.bulkDelete('genres', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
