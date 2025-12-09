// src/controllers/consultasController.js
const { Consulta, Paciente, Profissional, User } = require("../models");
const { Op } = require("sequelize");

// =============================
// CRIAR CONSULTA
// =============================
exports.createConsulta = async (req, res, next) => {
  try {
    const { paciente_id, profissional_id, scheduled_at, notes } = req.body;

    // aceita tanto `paciente_id` como o id da tabela `pacientes` quanto o `user.id`
    let paciente = await Paciente.findByPk(paciente_id);
    if (!paciente) {
      const user = await User.findByPk(paciente_id);
      if (user)
        paciente = await Paciente.findOne({ where: { user_id: user.id } });
    }
    if (!paciente)
      return res.status(400).json({ message: "Paciente inválido" });

    // aceita tanto `profissional_id` (profissionais.id) quanto user.id
    let profissional = await Profissional.findByPk(profissional_id);
    if (!profissional) {
      const user = await User.findByPk(profissional_id);
      if (user)
        profissional = await Profissional.findOne({
          where: { user_id: user.id },
        });
    }
    if (!profissional)
      return res.status(400).json({ message: "Profissional inválido" });

    const date = new Date(scheduled_at);
    if (isNaN(date.getTime()))
      return res.status(400).json({ message: "Data inválida" });

    try {
      // usa os IDs resolvidos (podem ser diferentes dos IDs recebidos no body)
      const pacienteId = paciente.id;
      const profissionalId = profissional.id;

      const consulta = await Consulta.create({
        paciente_id: pacienteId,
        profissional_id: profissionalId,
        scheduled_at: date,
        notes,
      });

      return res.status(201).json(consulta);
    } catch (err) {
      console.error(
        "Erro ao inserir consulta:",
        err.message || err,
        err.sql || "no-sql"
      );
      return res
        .status(500)
        .json({ message: "Erro ao criar consulta", detail: err.message });
    }
  } catch (err) {
    next(err);
  }
};

// =============================
// LISTAR CONSULTAS
// =============================
exports.listConsultas = async (req, res, next) => {
  try {
    const consultas = await Consulta.findAll({
      include: [
        { model: Paciente, attributes: ["id"] },
        { model: Profissional, attributes: ["id", "specialty"] },
      ],
    });

    return res.json(consultas);
  } catch (err) {
    next(err);
  }
};

// =============================
// PEGAR CONSULTA POR ID
// =============================
exports.getConsultaById = async (req, res, next) => {
  try {
    const consulta = await Consulta.findByPk(req.params.id);

    if (!consulta)
      return res.status(404).json({ message: "Consulta não encontrada" });

    return res.json(consulta);
  } catch (err) {
    next(err);
  }
};

// =============================
// CANCELAR CONSULTA
// =============================
exports.cancelConsulta = async (req, res, next) => {
  try {
    const consulta = await Consulta.findByPk(req.params.id);

    if (!consulta)
      return res.status(404).json({ message: "Consulta não encontrada" });

    consulta.status = "cancelada";
    await consulta.save();

    return res.json({ message: "Consulta cancelada" });
  } catch (err) {
    next(err);
  }
};
