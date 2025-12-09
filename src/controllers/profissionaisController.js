// src/controllers/profissionaisController.js
const { User, Profissional } = require("../models");
const bcrypt = require("bcryptjs");
const { encryptCpf, decryptCpf } = require("../utils/cryptoCpf");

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

      const profissionalUser = await User.create({
        name,
        email,
        password_hash,
        role: "profissional",
        cpf_encrypted: cpf ? encryptCpf(cpf) : null,
      });

      // cria também o registro na tabela `profissionais` (perfil do profissional)
      const specialty = req.body.specialty || "Clínica Geral";
      const profissionalProfile = await Profissional.create({
        user_id: profissionalUser.id,
        specialty,
      });

      res.status(201).json({
        id: profissionalUser.id,
        name: profissionalUser.name,
        email: profissionalUser.email,
        role: profissionalUser.role,
        profissional: {
          id: profissionalProfile.id,
          specialty: profissionalProfile.specialty,
        },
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
        attributes: ["id", "name", "email", "cpf_encrypted", "role"],
      });

      const result = profissionais.map((p) => {
        const cpf = p.cpf_encrypted
          ? decryptCpf(p.cpf_encrypted).replace(/.(?=.{2})/g, "*")
          : null;

        return {
          id: p.id,
          name: p.name,
          email: p.email,
          cpf,
          role: p.role,
        };
      });

      res.status(200).json(result);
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

      const cpf = profissional.cpf_encrypted
        ? decryptCpf(profissional.cpf_encrypted).replace(/.(?=.{2})/g, "*")
        : null;

      res.json({
        id: profissional.id,
        name: profissional.name,
        email: profissional.email,
        cpf,
        role: profissional.role,
      });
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
