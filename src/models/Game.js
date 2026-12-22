'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Game extends Model {
    static associate(models) {
      Game.belongsTo(models.User, {
        foreignKey: 'created_by',
        as: 'creator',
        onDelete: 'SET NULL',
      });
      Game.belongsToMany(models.Genre, {
        through: models.GameGenre,
        foreignKey: 'game_id',
        otherKey: 'genre_id',
        as: 'genres',
      });
      Game.hasMany(models.PlayLog, {
        foreignKey: 'game_id',
        as: 'playLogs',
        onDelete: 'CASCADE',
      });
      Game.hasMany(models.Review, {
        foreignKey: 'game_id',
        as: 'reviews',
        onDelete: 'CASCADE',
      });
    }
  }

  Game.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      developer: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      publisher: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      platform: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      release_year: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      cover_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Game',
      tableName: 'games',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return Game;
};
