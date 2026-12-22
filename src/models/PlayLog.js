'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PlayLog extends Model {
    static associate(models) {
      PlayLog.belongsTo(models.User, {
        foreignKey: 'user_id',
        as: 'user',
        onDelete: 'CASCADE',
      });
      PlayLog.belongsTo(models.Game, {
        foreignKey: 'game_id',
        as: 'game',
        onDelete: 'CASCADE',
      });
      PlayLog.hasMany(models.ProgressNote, {
        foreignKey: 'play_log_id',
        as: 'progressNotes',
        onDelete: 'CASCADE',
      });
    }
  }

  PlayLog.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      game_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM('wishlist', 'playing', 'completed', 'dropped'),
        allowNull: false,
        defaultValue: 'wishlist',
      },
      progress_percent: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
          max: 100,
        },
      },
      hours_played: {
        type: DataTypes.DECIMAL(6, 1),
        allowNull: false,
        defaultValue: 0,
      },
      started_at: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      completed_at: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'PlayLog',
      tableName: 'play_logs',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        {
          unique: true,
          fields: ['user_id', 'game_id'],
          name: 'play_logs_user_game_unique',
        },
      ],
    }
  );

  return PlayLog;
};
