const { Consulta } = require('../models');

module.exports = {
  criarConsulta(data) {
    return Consulta.create(data);
  },

  listar() {
    return Consulta.findAll();
  },

  buscarPorId(id) {
    return Consulta.findByPk(id);
  }
};
