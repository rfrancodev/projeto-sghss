// src/scripts/seed.js
const { sequelize, User, Paciente, Profissional } = require('../models');
const { encryptCpf } = require('../utils/cryptoCpf');
const bcrypt = require('bcrypt');

async function run() {
  await sequelize.sync({ force: true });
  const pass = await bcrypt.hash('senha123', 10);

  const u1 = await User.create({ name: 'João da Silva', email: 'joao@example.com', password_hash: pass, role: 'paciente', cpf_encrypted: encryptCpf('12345678901') });
  await Paciente.create({ user_id: u1.id, birth_date: '1990-05-01', phone: '11999998888', address: 'Rua A, 123' });

  const u2 = await User.create({ name: 'Dra. Maria', email: 'maria@example.com', password_hash: pass, role: 'profissional', cpf_encrypted: encryptCpf('98765432100') });
  await Profissional.create({ user_id: u2.id, specialty: 'Clínica Geral' });

  console.log('Seed complete');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
