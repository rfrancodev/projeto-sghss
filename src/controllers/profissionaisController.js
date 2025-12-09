// src/controllers/profissionaisController.js
const { User } = require("../models");
const bcrypt = require("bcryptjs");
const { encryptCpf } = require("../utils/cryptoCpf");

module.exports = {
  // Criar profissional
  async createProfissional(req, res) {
    try {
      const { name, email, password, cpf } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ message: "Dados incompletos" });
      }

      // verifica se email já existe
      const exists = await User.findOne({ where: { email } });
      if (exists)
        return res.status(409).json({ message: "Email já cadastrado" });

      const password_hash = await bcrypt.hash(password, 10);

      const profissional = await User.create({
        name,
        email,
        password_hash,
        role: "profissional",
        cpf_encrypted: cpf ? encryptCpf(cpf) : null,
      });

      res
        .status(201)
        .json({
          id: profissional.id,
          name: profissional.name,
          email: profissional.email,
          role: profissional.role,
        });
    } catch (error) {
      console.error("Erro ao criar profissional:", error);
      res.status(500).json({ message: "Erro ao criar profissional" });
    }
  },

  // Listar profissionais
  async getAll(req, res) {
    try {
      const profissionais = await User.findAll({
        where: { role: "profissional" },
        attributes: ["id", "name", "email", "cpf", "role"],
      });

      res.status(200).json(profissionais);
    } catch (error) {
      console.error("Erro ao listar profissionais:", error);
      res.status(500).json({ message: "Erro ao listar profissionais" });
    }
  },

  // Buscar por ID
  async getById(req, res) {
    try {
      const profissional = await User.findOne({
        where: { id: req.params.id, role: "profissional" },
      });

      if (!profissional) {
        return res.status(404).json({ message: "Profissional não encontrado" });
      }

      res.json(profissional);
    } catch (error) {
      console.error("Erro ao buscar profissional:", error);
      res.status(500).json({ message: "Erro ao buscar profissional" });
    }
  },

  // Atualizar profissional
  async update(req, res) {
    try {
      const profissional = await User.findOne({
        where: { id: req.params.id, role: "profissional" },
      });

      if (!profissional) {
        return res.status(404).json({ message: "Profissional não encontrado" });
      }

      await profissional.update(req.body);
      res.json(profissional);
    } catch (error) {
      console.error("Erro ao atualizar profissional:", error);
      res.status(500).json({ message: "Erro ao atualizar profissional" });
    }
  },

  // Remover profissional
  async remove(req, res) {
    try {
      const profissional = await User.findOne({
        where: { id: req.params.id, role: "profissional" },
      });

      if (!profissional) {
        return res.status(404).json({ message: "Profissional não encontrado" });
      }

      await profissional.destroy();
      res.json({ message: "Profissional removido com sucesso" });
    } catch (error) {
      console.error("Erro ao excluir profissional:", error);
      res.status(500).json({ message: "Erro ao excluir profissional" });
    }
  },
};
