// src/controllers/authController.js
const { User, Paciente, Profissional } = require("../models");
const bcrypt = require("bcryptjs"); // CORRIGIDO
const jwt = require("jsonwebtoken");
const { encryptCpf } = require("../utils/cryptoCpf");

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role = "paciente", cpf } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Dados incompletos" });

    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: "Email já cadastrado" });

    const password_hash = await bcrypt.hash(password, 10);
    const cpf_encrypted = cpf ? encryptCpf(cpf) : null;

    const user = await User.create({
      name,
      email,
      password_hash,
      role,
      cpf_encrypted,
    });

    // cria perfil correspondente
    let profile = null;
    if (role === "paciente") {
      const { birth_date, phone, address } = req.body;
      profile = await Paciente.create({
        user_id: user.id,
        birth_date,
        phone,
        address,
      });
    } else if (role === "profissional") {
      const specialty = req.body.specialty || "Clínica Geral";
      profile = await Profissional.create({ user_id: user.id, specialty });
    }

    return res.status(201).json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      profile: profile ? { id: profile.id } : undefined,
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user)
      return res.status(401).json({ message: "Credenciais inválidas" });

    // como seu User NÃO TEM user.checkPassword(), isso aqui é obrigatório:
    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) return res.status(401).json({ message: "Credenciais inválidas" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};
