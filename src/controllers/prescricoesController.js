// src/controllers/prescricoesController.js
const { Prescricao, Consulta } = require('../models');

exports.createPrescricao = async (req, res, next) => {
  try {
    const { consulta_id, content } = req.body;

    if (!consulta_id || !content)
      return res.status(400).json({ message: 'Dados incompletos' });

    const consulta = await Consulta.findByPk(consulta_id);
    if (!consulta)
      return res.status(404).json({ message: 'Consulta não encontrada' });

    const prescricao = await Prescricao.create({ consulta_id, content });

    return res.status(201).json({
      id: prescricao.id,
      consulta_id,
      content
    });

  } catch (err) {
    next(err);
  }
};

exports.getPrescricao = async (req, res, next) => {
  try {
    const prescricao = await Prescricao.findByPk(req.params.id);

    if (!prescricao)
      return res.status(404).json({ message: 'Prescrição não encontrada' });

    return res.json(prescricao);

  } catch (err) {
    next(err);
  }
};
