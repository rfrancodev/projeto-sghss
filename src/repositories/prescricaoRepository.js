const { Prescricao } = require('../models');

module.exports = {
  create(data) {
    return Prescricao.create(data);
  },
  findById(id) {
    return Prescricao.findByPk(id);
  }
};
