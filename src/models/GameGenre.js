'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class GameGenre extends Model {
    static associate() {
      // Pivot table between Game and Genre
    }
  }

  GameGenre.init(
    {
      game_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
      genre_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'GameGenre',
      tableName: 'game_genres',
      underscored: true,
      timestamps: false,
    }
  );

  return GameGenre;
};
