'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ProgressNote extends Model {
    static associate(models) {
      ProgressNote.belongsTo(models.PlayLog, {
        foreignKey: 'play_log_id',
        as: 'playLog',
        onDelete: 'CASCADE',
      });
    }
  }

  ProgressNote.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      play_log_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      note: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      screenshot_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      logged_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: 'ProgressNote',
      tableName: 'progress_notes',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ProgressNote;
};
