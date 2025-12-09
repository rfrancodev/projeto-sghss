// src/models/consulta.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Consulta = sequelize.define('Consulta', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,   // CORRIGIDO
      primaryKey: true
    },
    paciente_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    profissional_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    scheduled_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'agendada'
    },
    notes: DataTypes.TEXT
  }, {
    tableName: 'consultas',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Consulta;
};
