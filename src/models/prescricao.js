// src/models/prescricao.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Prescricao = sequelize.define('Prescricao', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,    // CORRIGIDO
      primaryKey: true
    },
    consulta_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    tableName: 'prescricoes',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Prescricao;
};
