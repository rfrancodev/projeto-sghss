// src/models/profissional.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Profissional = sequelize.define('Profissional', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,   // CORRIGIDO
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    specialty: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    tableName: 'profissionais',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Profissional;
};
