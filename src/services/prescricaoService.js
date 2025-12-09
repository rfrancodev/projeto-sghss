const { Prescricao } = require('../models');

module.exports = {
  criarPrescricao(data) {
    return Prescricao.create(data);
  },

  buscarPorId(id) {
    return Prescricao.findByPk(id);
  }
};
