// src/models/paciente.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Paciente = sequelize.define('Paciente', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,   // CORRIGIDO
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false
    },
    birth_date: DataTypes.DATE,
    phone: DataTypes.STRING,
    address: DataTypes.TEXT
  }, {
    tableName: 'pacientes',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Paciente;
};
