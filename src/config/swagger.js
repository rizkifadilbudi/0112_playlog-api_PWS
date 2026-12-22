const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PlayLog API',
    version: '1.0.0',
    description:
      'REST API untuk Tracker Backlog Game & Review Komunitas menggunakan Express.js, PostgreSQL, Sequelize ORM, JWT, bcrypt, Rate Limit, dan Multer.',
  },
  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  tags: [
    { name: 'Auth', description: 'Registrasi, Login, Refresh Token, Logout, dan Profil' },
    { name: 'Users', description: 'Manajemen pengguna & role (Admin)' },
    { name: 'Genres', description: 'CRUDS Genre Game' },
    { name: 'Games', description: 'CRUDS Katalog Game & Upload Cover' },
    { name: 'PlayLogs', description: 'CRUDS Tracker Backlog Game' },
    { name: 'ProgressNotes', description: 'CRUDS Catatan Progres & Upload Screenshot' },
    { name: 'Reviews', description: 'CRUDS Ulasan & Rating Komunitas' },
  ],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register akun baru',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                  username: { type: 'string', example: 'gamer_baru' },
                  email: { type: 'string', example: 'gamer_baru@mail.com' },
                  password: { type: 'string', example: 'Rahasia123!' },
                  bio: { type: 'string', example: 'Suka game RPG dan Indie' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Registrasi berhasil' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan JWT Access & Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'gamer@playlog.local' },
                  password: { type: 'string', example: 'Gamer123!' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Login berhasil' } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui Access Token menggunakan Refresh Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Token berhasil diperbarui' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout & revoke Refresh Token',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refresh_token'],
                properties: { refresh_token: { type: 'string' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Logout berhasil' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Ambil profil pengguna saat ini',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Profil pengguna' } },
      },
      put: {
        tags: ['Auth'],
        summary: 'Perbarui profil & upload avatar (multipart/form-data)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string' },
                  bio: { type: 'string' },
                  password: { type: 'string' },
                  avatar: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Profil diperbarui' } },
      },
    },
    '/genres': {
      get: {
        tags: ['Genres'],
        summary: 'Daftar & cari genre game',
        parameters: [{ name: 'search', in: 'query', schema: { type: 'string' } }],
        responses: { 200: { description: 'Daftar genre' } },
      },
      post: {
        tags: ['Genres'],
        summary: 'Tambah genre baru (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Simulation' },
                  slug: { type: 'string', example: 'simulation' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Genre ditambahkan' } },
      },
    },
    '/games': {
      get: {
        tags: ['Games'],
        summary: 'Daftar & cari katalog game',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'platform', in: 'query', schema: { type: 'string' } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: { 200: { description: 'Daftar game' } },
      },
      post: {
        tags: ['Games'],
        summary: 'Tambah game baru + upload cover (Admin)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['title', 'developer', 'platform'],
                properties: {
                  title: { type: 'string', example: 'Persona 5 Royal' },
                  developer: { type: 'string', example: 'Atlus' },
                  publisher: { type: 'string', example: 'SEGA' },
                  platform: { type: 'string', example: 'PC, PS5, Switch' },
                  release_year: { type: 'integer', example: 2020 },
                  description: { type: 'string' },
                  genre_ids: { type: 'string', example: '1,2' },
                  cover: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Game berhasil ditambahkan' } },
      },
    },
    '/play-logs': {
      get: {
        tags: ['PlayLogs'],
        summary: 'Daftar & cari backlog game milik pengguna',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['wishlist', 'playing', 'completed', 'dropped'] },
          },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Daftar backlog' } },
      },
      post: {
        tags: ['PlayLogs'],
        summary: 'Tambahkan game ke backlog',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['game_id'],
                properties: {
                  game_id: { type: 'integer', example: 1 },
                  status: {
                    type: 'string',
                    enum: ['wishlist', 'playing', 'completed', 'dropped'],
                    example: 'playing',
                  },
                  progress_percent: { type: 'integer', example: 35 },
                  hours_played: { type: 'number', example: 14.5 },
                  started_at: { type: 'string', example: '2026-12-01' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Backlog berhasil dibuat' } },
      },
    },
    '/progress-notes': {
      get: {
        tags: ['ProgressNotes'],
        summary: 'Daftar & cari catatan progres milik pengguna',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'play_log_id', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Daftar catatan progres' } },
      },
      post: {
        tags: ['ProgressNotes'],
        summary: 'Buat catatan progres baru + upload screenshot',
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['play_log_id', 'title', 'note'],
                properties: {
                  play_log_id: { type: 'integer', example: 1 },
                  title: { type: 'string', example: 'Kalahkan Margit' },
                  note: { type: 'string', example: 'Akhirnya menang setelah 12 percobaan.' },
                  screenshot: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Catatan progres dibuat' } },
      },
    },
    '/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'Daftar & cari review komunitas',
        parameters: [
          { name: 'game_id', in: 'query', schema: { type: 'integer' } },
          { name: 'min_rating', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Daftar review komunitas' } },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Tulis review untuk game',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['game_id', 'rating', 'title', 'content'],
                properties: {
                  game_id: { type: 'integer', example: 1 },
                  rating: { type: 'integer', example: 9 },
                  title: { type: 'string', example: 'Masterpiece Open-World!' },
                  content: {
                    type: 'string',
                    example: 'Eksplorasi sangat memuaskan dan desain boss luar biasa.',
                  },
                  is_spoiler: { type: 'boolean', example: false },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Review berhasil dipublikasikan' } },
      },
    },
  },
};

module.exports = swaggerSpec;
