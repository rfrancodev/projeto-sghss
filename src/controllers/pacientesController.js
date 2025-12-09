// src/controllers/pacientesController.js
const { Paciente, User } = require('../models');
const bcrypt = require('bcryptjs');
const { encryptCpf, decryptCpf } = require('../utils/cryptoCpf');
const { Sequelize } = require('sequelize');

exports.createPaciente = async (req, res, next) => {
  try {
    const { name, email, password, cpf, birth_date, phone, address } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Dados incompletos' });

    // verifica se email já existe
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: 'Email já cadastrado' });

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'paciente',
      cpf_encrypted: cpf ? encryptCpf(cpf) : null
    });

    const paciente = await Paciente.create({
      user_id: user.id,
      birth_date,
      phone,
      address
    });

    return res.status(201).json({
      message: "Paciente criado com sucesso",
      paciente_id: paciente.id,
      user_id: user.id
    });

  } catch (err) {
    // trata erro de constraint do Sequelize/SQLite
    if (err instanceof Sequelize.UniqueConstraintError) {
      return res.status(409).json({ message: 'Dado único violado', details: err.errors });
    }
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const pacientes = await Paciente.findAll({
      include: [{ model: User, attributes: ['id', 'name', 'email', 'cpf_encrypted'] }]
    });

    const result = pacientes.map(p => {
      const cpf = p.User.cpf_encrypted
        ? decryptCpf(p.User.cpf_encrypted).replace(/.(?=.{2})/g, '*')
        : null;

      return {
        id: p.id,
        name: p.User.name,
        email: p.User.email,
        cpf,
        birth_date: p.birth_date,
        phone: p.phone,
        address: p.address
      };
    });

    return res.json(result);

  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id, {
      include: [{ model: User, attributes: ['id', 'name', 'email', 'cpf_encrypted'] }]
    });

    if (!paciente)
      return res.status(404).json({ message: 'Paciente não encontrado' });

    const cpf = paciente.User.cpf_encrypted
      ? decryptCpf(paciente.User.cpf_encrypted).replace(/.(?=.{2})/g, '*')
      : null;

    return res.json({
      id: paciente.id,
      name: paciente.User.name,
      email: paciente.User.email,
      cpf,
      birth_date: paciente.birth_date,
      phone: paciente.phone,
      address: paciente.address
    });

  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id);

    if (!paciente)
      return res.status(404).json({ message: 'Paciente não encontrado' });

    await paciente.update(req.body);

    return res.json({ message: 'Paciente atualizado com sucesso' });

  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const paciente = await Paciente.findByPk(req.params.id);

    if (!paciente)
      return res.status(404).json({ message: 'Paciente não encontrado' });

    await paciente.destroy();

    return res.json({ message: 'Paciente removido' });

  } catch (err) {
    next(err);
  }
};
