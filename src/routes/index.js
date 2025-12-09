
// src/routes/index.js
const express = require('express');
const router = express.Router();

// Controllers
const authCtrl = require('../controllers/authController');
const pacientesCtrl = require('../controllers/pacientesController');
const consultasCtrl = require('../controllers/consultasController');
const prescricoesCtrl = require('../controllers/prescricoesController');
const profissionaisCtrl = require('../controllers/profissionaisController');

// const notificationsCtrl = require('../controllers/notificationsController');

console.log({
  hasAuth: !!authCtrl,
  hasPacientes: !!pacientesCtrl,
  hasConsultas: !!consultasCtrl,
  hasPrescricoes: !!prescricoesCtrl,
});


// Middlewares
const authMiddleware = require('../middlewares/authMiddleware');


// ============================
// AUTH
// ============================
router.post('/auth/signup', authCtrl.signup);
router.post('/auth/login', authCtrl.login);

// ============================
// PROFISSIONAIS
// ============================
router.post('/profissionais', authMiddleware(['admin']), profissionaisCtrl.createProfissional);
router.get('/profissionais', authMiddleware(), profissionaisCtrl.getAll);
router.get('/profissionais/:id', authMiddleware(), profissionaisCtrl.getById);
router.put('/profissionais/:id', authMiddleware(['admin']), profissionaisCtrl.update);
router.delete('/profissionais/:id', authMiddleware(['admin']), profissionaisCtrl.remove);

// ============================
// PACIENTES
// ============================
router.post('/pacientes', pacientesCtrl.createPaciente);
router.get('/pacientes', authMiddleware(), pacientesCtrl.getAll);
router.get('/pacientes/:id', authMiddleware(), pacientesCtrl.getById);
router.put('/pacientes/:id', authMiddleware(), pacientesCtrl.update);
router.delete('/pacientes/:id', authMiddleware(['admin']), pacientesCtrl.remove);


// ============================
// CONSULTAS
// ============================
router.post('/consultas', authMiddleware(), consultasCtrl.createConsulta);
router.get('/consultas', authMiddleware(), consultasCtrl.listConsultas);
router.get('/consultas/:id', authMiddleware(), consultasCtrl.getConsultaById);
router.delete(
  '/consultas/:id',
  authMiddleware(['admin', 'profissional']),
  consultasCtrl.cancelConsulta
);


// ============================
// PRESCRIÇÕES
// ============================
router.post(
  '/prescricoes',
  authMiddleware(['profissional', 'admin']),
  prescricoesCtrl.createPrescricao
);

router.get(
  '/prescricoes/:id',
  authMiddleware(),
  prescricoesCtrl.getPrescricao
);


// ============================
// NOTIFICAÇÕES
// ============================
// router.post(
//   '/notify',
//   authMiddleware(['admin', 'profissional']),
//   notificationsCtrl.sendNotification
// );


module.exports = router;
