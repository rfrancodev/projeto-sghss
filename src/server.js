// src/server.js
require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

(async () => {
  console.log("🔄 Sincronizando banco de dados...");
  await sequelize.sync();
  console.log("✅ Banco sincronizado com sucesso.");

  app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));
})();
