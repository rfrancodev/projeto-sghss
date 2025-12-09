const { Consulta } = require('../models');

module.exports = {
  create(data) {
    return Consulta.create(data);
  },
  findAll() {
    return Consulta.findAll();
  },
  findById(id) {
    return Consulta.findByPk(id);
  }
};
