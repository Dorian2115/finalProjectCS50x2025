const authRouter = require("../../routes/auth.js");
const User = require("../../models/User");
const bcrypt = require("bcrypt");
const express = require("express");
const request = require("supertest");

process.env.JWT_SECRET = "test-secret";

const app = express();
app.use(express.json());
app.use("/api/auth", authRouter);

jest.mock("../../models/User");
jest.mock("bcrypt");

beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.restoreAllMocks());

const mockUser = {
  displayName: "Test User",
  email: "test@example.com",
  passwordHash: "hashedPassword123",
};

test("POST /api/auth/login dla nieistniejącego użytkownika zwraca 404", async () => {
  User.findOne.mockResolvedValue(null); // symulacja, że użytkownik nie istnieje
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "password123" });

  expect(response.status).toBe(404);
  expect(response.body.error).toContain("Użytkownik nie istnieje");
  expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
});

test("POST /api/auth/login dla złego maila zwraca 400", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example", password: "password123" });

  expect(response.status).toBe(400);
  expect(response.body.error).toContain("Niepoprawny format email");
  expect(User.findOne).not.toHaveBeenCalled();
});

test("POST /api/auth/login dla braku hasła zwraca 400", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "" });

  expect(response.status).toBe(400);
  expect(response.body.error).toContain("Hasło jest wymagane");
  expect(User.findOne).not.toHaveBeenCalled();
});

test("POST /api/auth/login dla złego hasła zwraca 401", async () => {
  User.findOne.mockResolvedValue(mockUser);
  bcrypt.compare.mockResolvedValue(false);

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "wrongpassword" });

  expect(response.status).toBe(401);
  expect(response.body.error).toContain("Nieprawidłowe hasło");
  expect(bcrypt.compare).toHaveBeenCalledWith(
    "wrongpassword",
    mockUser.passwordHash,
  );
  expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
});

test("POST /api/auth/login dla dobrego hasła zwraca 200", async () => {
  User.findOne.mockResolvedValue(mockUser);
  bcrypt.compare.mockResolvedValue(true);

  const response = await request(app).post("/api/auth/login").send({
    email: "test@example.com",
    password: "password123",
  });

  expect(response.status).toBe(200);
  expect(response.body.user).not.toHaveProperty("passwordHash");
  expect(typeof response.body.token).toBe("string");
  expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
});

test("POST /api/auth/login dla błedu bazy zwraca 500", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  User.findOne.mockRejectedValue(new Error("DB down"));

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "test@example.com", password: "password123" });

  expect(response.status).toBe(500);
  expect(response.body.error).toContain("Failed to login");
  expect(User.findOne).toHaveBeenCalledWith({ email: "test@example.com" });
});

test("POST /api/auth/register dla nieprawidłowej nazwy użytkownika zwraca 400", async () => {
  const response = await request(app).post("/api/auth/register").send({
    email: "test@example.com",
    password: "password123",
    displayName: "Te",
  });

  expect(response.status).toBe(400);
  expect(response.body.error).toContain(
    "Imię/nazwa musi mieć od 3 do 20 znaków",
  );
  expect(User.findOne).not.toHaveBeenCalled();
});
