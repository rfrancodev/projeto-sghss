const Sequelize = require('sequelize');
const sequelize = require('../config/db');

// Importa cada model passando o sequelize
const User = require('./user')(sequelize);
const Paciente = require('./paciente')(sequelize);
const Profissional = require('./profissional')(sequelize);
const Consulta = require('./consulta')(sequelize);
const Prescricao = require('./prescricao')(sequelize);
const AuditLog = require('./audit_log')(sequelize);


// ======================
// ASSOCIATIONS
// ======================

// User -> Paciente (1:1)
User.hasOne(Paciente, { foreignKey: 'user_id' });
Paciente.belongsTo(User, { foreignKey: 'user_id' });

// User -> Profissional (1:1)
User.hasOne(Profissional, { foreignKey: 'user_id' });
Profissional.belongsTo(User, { foreignKey: 'user_id' });

// Paciente -> Consulta (1:N)
Paciente.hasMany(Consulta, { foreignKey: 'paciente_id' });
Consulta.belongsTo(Paciente, { foreignKey: 'paciente_id' });

// Profissional -> Consulta (1:N)
Profissional.hasMany(Consulta, { foreignKey: 'profissional_id' });
Consulta.belongsTo(Profissional, { foreignKey: 'profissional_id' });

// Consulta -> Prescricao (1:1)
Consulta.hasOne(Prescricao, { foreignKey: 'consulta_id' });
Prescricao.belongsTo(Consulta, { foreignKey: 'consulta_id' });

// ======================
// EXPORTAÇÃO CORRETA
// ======================
module.exports = {
  sequelize,
  User,
  Paciente,
  Profissional,
  Consulta,
  Prescricao,
  AuditLog
};
