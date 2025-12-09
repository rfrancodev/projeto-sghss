const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/models");

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || "testsecret";
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe("Profissionais endpoints", () => {
  test("signup cria profissional via /auth/signup", async () => {
    const res = await request(app)
      .post("/auth/signup")
      .send({
        name: "Dra Teste",
        email: "dra.teste@example.com",
        password: "senha123",
        role: "profissional",
        cpf: "12345678901",
      })
      .set("Accept", "application/json");

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.role).toBe("profissional");
  });

  test("rota /profissionais cria profissional com token admin", async () => {
    // cria admin
    await request(app)
      .post("/auth/signup")
      .send({
        name: "Admin",
        email: "admin@example.com",
        password: "adminpass",
        role: "admin",
      })
      .set("Accept", "application/json");

    // login admin
    const login = await request(app)
      .post("/auth/login")
      .send({ email: "admin@example.com", password: "adminpass" });

    expect(login.statusCode).toBe(200);
    const token = login.body.token;

    const res = await request(app)
      .post("/profissionais")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Dr Criado",
        email: "dr.criado@example.com",
        password: "senha123",
        cpf: "98765432100",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.role).toBe("profissional");
  });
});
