require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');

const PORT = Number(process.env.PORT) || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi ke database PostgreSQL berhasil.');

    app.listen(PORT, () => {
      console.log(`🚀 PlayLog API berjalan di http://localhost:${PORT}`);
      console.log(`📚 Swagger UI tersedia di http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('❌ Gagal menghubungkan ke database PostgreSQL:', error.message);
    process.exit(1);
  }
};

startServer();
