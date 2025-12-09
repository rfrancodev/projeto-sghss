const request = require("supertest");
const app = require("../src/app");
const { sequelize, Paciente, Profissional } = require("../src/models");

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "testsecret";
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe("Consultas endpoints", () => {
  test("Cria consulta com dados válidos", async () => {
    // cria paciente via signup + cria registro em Paciente
    const signupPaciente = await request(app)
      .post("/auth/signup")
      .send({
        name: "Paciente Teste",
        email: "paciente@test.com",
        password: "senha123",
        role: "paciente",
      });

    expect(signupPaciente.statusCode).toBe(201);
    const pacienteUserId = signupPaciente.body.id;

    const paciente = await Paciente.create({ user_id: pacienteUserId });

    // cria profissional via signup + cria registro em Profissional
    const signupProf = await request(app)
      .post("/auth/signup")
      .send({
        name: "Prof Teste",
        email: "prof@test.com",
        password: "senha123",
        role: "profissional",
      });

    expect(signupProf.statusCode).toBe(201);
    const profUserId = signupProf.body.id;

    const profissional = await Profissional.create({
      user_id: profUserId,
      specialty: "Clínica Geral",
    });

    // login como paciente para obter token
    const login = await request(app)
      .post("/auth/login")
      .send({ email: "paciente@test.com", password: "senha123" });

    expect(login.statusCode).toBe(200);
    const token = login.body.token;

    // cria consulta
    const res = await request(app)
      .post("/consultas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        paciente_id: paciente.id,
        profissional_id: profissional.id,
        scheduled_at: "2026-01-01T14:00:00",
        notes: "Consulta inicial",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.paciente_id).toBe(paciente.id);
    expect(res.body.profissional_id).toBe(profissional.id);
  });

  test("Retorna 400 para paciente inválido", async () => {
    // cria um usuário e faz login (precisa de token)
    await request(app)
      .post("/auth/signup")
      .send({ name: "User X", email: "userx@test.com", password: "senha123" });

    const login = await request(app)
      .post("/auth/login")
      .send({ email: "userx@test.com", password: "senha123" });

    const token = login.body.token;

    const res = await request(app)
      .post("/consultas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        paciente_id: "00000000-0000-0000-0000-000000000000",
        profissional_id: "00000000-0000-0000-0000-000000000000",
        scheduled_at: "2026-01-01T14:00:00",
      });

    expect(res.statusCode).toBe(400);
    // Mensagem pode ser 'Paciente inválido' ou 'Profissional inválido' dependendo da ordem de validação
    expect([
      "Paciente inválido",
      "Profissional inválido",
      "Data inválida",
    ]).toContain(res.body.message);
  });
});
